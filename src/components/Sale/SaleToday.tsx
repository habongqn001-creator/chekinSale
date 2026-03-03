import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { text, todayVNDate } from '../../utils';
import {
  ChevronRight,
  Clock,
  CheckCircle,
  LayoutGrid,
  MapPin
} from 'lucide-react';
import CustomerVisitDetail from './CustomerVisitDetail';

type Tab = 'ALL' | 'VISITED' | 'PENDING';

export default function SaleToday({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState<Tab>('ALL');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const today = todayVNDate();

  // 1. Get Sale's plan for today
  const planLines = useMemo(() => {
    const salePlan = db.visitPlans.find(vp => vp.sale_id === user.id && vp.plan_date === today);
    if (!salePlan) return [];

    return db.getPlanLines(salePlan.id).map(l => {
      const visits = db.getVisitsByCustomer(user.id, l.customer_id);
      const isVisited = visits.some(v => v.checkin_time.startsWith(today));
      return { ...l, isVisited };
    });
  }, [user.id, today]);

  // 2. Filter by tab
  const filteredLines = useMemo(() => {
    if (activeTab === 'VISITED') return planLines.filter(l => l.isVisited);
    if (activeTab === 'PENDING') return planLines.filter(l => !l.isVisited);
    return planLines;
  }, [planLines, activeTab]);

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
        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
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
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            {t === 'ALL' ? 'Tất cả' : t === 'VISITED' ? 'Đã viếng thăm' : 'Chưa viếng thăm'}
            <span className="ml-1 opacity-60">
              ({t === 'ALL' ? planLines.length : t === 'VISITED' ? planLines.filter(l => l.isVisited).length : planLines.filter(l => !l.isVisited).length})
            </span>
          </button>
        ))}
      </div>

      {/* Customer List */}
      <div className="space-y-3 pt-1">
        {filteredLines.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-100 mx-1">
            <Clock size={32} className="mx-auto text-gray-200 mb-2" />
            <p className="text-xs text-gray-400 italic font-medium">Không tìm thấy khách hàng nào</p>
          </div>
        ) : (
          filteredLines.map((l, idx) => (
            <div
              key={`${l.customer_id}-${idx}`}
              onClick={() => setSelectedCustomerId(l.customer_id)}
              className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 mx-1 flex items-center justify-between hover:bg-blue-50 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${l.isVisited ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600 group-hover:bg-white'
                  }`}>
                  {l.isVisited ? <CheckCircle size={24} /> : <Clock size={24} />}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{text(l.customer_name_snapshot)}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-tight">
                    <MapPin size={10} className="text-blue-400" />
                    <span className="truncate max-w-[150px]">{text(l.customer_address_snapshot)}</span>
                  </div>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-400 transition-colors" />
            </div>
          ))
        )}
      </div>

      {/* No Plan Helper */}
      {planLines.length === 0 && (
        <div className="mx-1 p-4 bg-orange-50/50 rounded-2xl border border-orange-100 flex gap-3">
          <div className="text-orange-500 mt-0.5"><Clock size={16} /></div>
          <p className="text-[10px] text-orange-600 font-medium leading-relaxed">
            Bạn chưa có kế hoạch viếng thăm được duyệt cho ngày hôm nay. Vui lòng kiểm tra lại trong tab Kế hoạch.
          </p>
        </div>
      )}
    </div>
  );
}
