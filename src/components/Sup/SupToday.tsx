import React, { useState, useMemo } from 'react';
import { User, Customer } from '../../types';
import { db } from '../../data';
import { text, todayVNDate } from '../../utils';
import {
    Users,
    MapPin,
    CheckCircle2,
    Search,
    ChevronRight,
    Clock,
    CheckCircle,
    LayoutGrid
} from 'lucide-react';
import CustomerVisitDetail from '../Sale/CustomerVisitDetail';

type Tab = 'ALL' | 'VISITED' | 'PENDING';

export default function SupToday({ user }: { user: User }) {
    const [activeTab, setActiveTab] = useState<Tab>('ALL');
    const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

    const today = todayVNDate();

    // 1. Get Supervisor's plans for today
    const todaySupPlans = useMemo(() => {
        return (db as any).getSupPlans().filter((p: any) => p.date === today);
    }, [today]);

    // 2. Aggregate customers from all sales in those plans
    const allCustomers = useMemo(() => {
        const list: any[] = [];
        todaySupPlans.forEach((sp: any) => {
            sp.sale_ids.forEach((sid: string) => {
                const salePlan = db.visitPlans.find(vp => vp.sale_id === sid && vp.plan_date === today);
                if (salePlan) {
                    const lines = db.getPlanLines(salePlan.id);
                    lines.forEach(l => {
                        // Check if visited
                        const visits = db.getVisitsByCustomer(sid, l.customer_id);
                        const isVisited = visits.some(v => v.checkin_time.startsWith(today));

                        list.push({
                            ...l,
                            saleId: sid,
                            saleName: db.getUsers().find(u => u.id === sid)?.name,
                            isVisited
                        });
                    });
                }
            });
        });
        // Remove duplicates if same customer planned by multiple sales (unlikely but safe)
        return Array.from(new Map(list.map(item => [item.customer_id, item])).values());
    }, [todaySupPlans, today]);

    // 3. Filter by tab
    const filteredCustomers = useMemo(() => {
        if (activeTab === 'VISITED') return allCustomers.filter(c => c.isVisited);
        if (activeTab === 'PENDING') return allCustomers.filter(c => !c.isVisited);
        return allCustomers;
    }, [allCustomers, activeTab]);

    if (selectedCustomerId) {
        return (
            <CustomerVisitDetail
                user={user}
                customerId={selectedCustomerId}
                onBack={() => setSelectedCustomerId(null)}
            />
        );
    }

    return (
        <div className="space-y-4 pb-20">
            <div className="px-1 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-800">Lộ trình hôm nay</h2>
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                    <LayoutGrid size={20} />
                </div>
            </div>

            {/* Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-2xl mx-1">
                {(['ALL', 'VISITED', 'PENDING'] as const).map((t) => (
                    <button
                        key={t}
                        onClick={() => setActiveTab(t)}
                        className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all ${activeTab === t
                                ? 'bg-white text-purple-700 shadow-sm'
                                : 'text-gray-400 hover:text-gray-600'
                            }`}
                    >
                        {t === 'ALL' ? 'Tất cả' : t === 'VISITED' ? 'Đã viếng thăm' : 'Chưa viếng thăm'}
                        <span className="ml-1 opacity-60">
                            ({t === 'ALL' ? allCustomers.length : t === 'VISITED' ? allCustomers.filter(c => c.isVisited).length : allCustomers.filter(c => !c.isVisited).length})
                        </span>
                    </button>
                ))}
            </div>

            {/* Customer List */}
            <div className="space-y-3 pt-1">
                {filteredCustomers.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-100 mx-1">
                        <Clock size={32} className="mx-auto text-gray-200 mb-2" />
                        <p className="text-xs text-gray-400 italic font-medium">Không tìm thấy khách hàng nào</p>
                    </div>
                ) : (
                    filteredCustomers.map((c, idx) => (
                        <div
                            key={`${c.customer_id}-${idx}`}
                            onClick={() => setSelectedCustomerId(c.customer_id)}
                            className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 mx-1 flex items-center justify-between hover:bg-purple-50 active:scale-[0.98] transition-all cursor-pointer group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${c.isVisited ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600 group-hover:bg-white'
                                    }`}>
                                    {c.isVisited ? <CheckCircle size={24} /> : <Clock size={24} />}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{text(c.customer_name_snapshot)}</h4>
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-tight">
                                        <span className="text-purple-600">{text(c.saleName)}</span>
                                        <span className="opacity-30">•</span>
                                        <span className="truncate max-w-[120px]">{text(c.customer_address_snapshot)}</span>
                                    </div>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-gray-300 group-hover:text-purple-400 transition-colors" />
                        </div>
                    ))
                )}
            </div>

            {/* Info helper */}
            <div className="mx-1 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
                <div className="text-blue-500 mt-0.5"><Users size={16} /></div>
                <p className="text-[10px] text-blue-600 font-medium leading-relaxed">
                    Danh sách này bao gồm tất cả khách hàng trong lộ trình của các nhân viên Sale mà bạn đã chọn giám sát trong ngày hôm nay.
                </p>
            </div>
        </div>
    );
}
