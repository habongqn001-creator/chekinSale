import React, { useState, useMemo } from 'react';
import { User, Plan } from '../../types';
import { db } from '../../data';
import { text, todayVNDate } from '../../utils';
import {
    Calendar,
    ClipboardCheck,
    AlertCircle,
    ChevronRight,
    Plus,
    ArrowLeft,
    MapPin,
    Search,
    Check,
    X,
    Users,
    Info
} from 'lucide-react';

type View = 'LIST' | 'CREATE' | 'DETAIL';

interface SupPlanItem {
    id: string;
    date: string;
    province: string;
    sale_ids: string[];
    note: string;
}

export default function SupPlan({ user }: { user: User }) {
    const [view, setView] = useState<View>('LIST');
    const [filterDate, setFilterDate] = useState(todayVNDate());
    const [filterProvince, setFilterProvince] = useState('');
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

    const supPlans = (db as any).getSupPlans();

    // Filtered plans for the list
    const filteredPlans = useMemo(() => {
        return supPlans.filter(p => {
            const matchDate = !filterDate || p.date === filterDate;
            const matchProvince = !filterProvince || p.province === filterProvince;
            return matchDate && matchProvince;
        });
    }, [supPlans, filterDate, filterProvince]);

    const selectedPlan = useMemo(() => {
        return supPlans.find(p => p.id === selectedPlanId);
    }, [supPlans, selectedPlanId]);

    if (view === 'CREATE') {
        return (
            <CreatePlanForm
                user={user}
                onBack={() => setView('LIST')}
                onSave={(newPlan) => {
                    (db as any).addSupPlan(newPlan);
                    setView('LIST');
                }}
            />
        );
    }

    if (view === 'DETAIL' && selectedPlan) {
        return (
            <PlanDetail
                plan={selectedPlan}
                onBack={() => {
                    setView('LIST');
                    setSelectedPlanId(null);
                }}
                onUpdate={(updated) => {
                    const idx = (db as any).supPlans.findIndex((p: any) => p.id === updated.id);
                    if (idx >= 0) (db as any).supPlans[idx] = updated;
                    setView('LIST');
                    setSelectedPlanId(null);
                }}
            />
        );
    }

    return (
        <div className="space-y-4 pb-20">
            <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-bold text-gray-800">Kế hoạch giám sát</h2>
                <button
                    onClick={() => setView('CREATE')}
                    className="p-2 bg-purple-600 text-white rounded-full shadow-lg shadow-purple-100 active:scale-90 transition-transform"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-2 gap-3">
                <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="date"
                        value={filterDate}
                        onChange={e => setFilterDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none"
                    />
                </div>
                <div className="relative">
                    <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select
                        value={filterProvince}
                        onChange={e => setFilterProvince(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none font-medium"
                    >
                        <option value="">Tất cả Tỉnh</option>
                        {user.provinces.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
            </div>

            {/* Schedule List */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">Kế hoạch đã tạo</h3>
                {filteredPlans.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                        <Info size={32} className="mx-auto text-gray-300 mb-2" />
                        <p className="text-xs text-gray-400 italic">Không có kế hoạch nào được tìm thấy.</p>
                    </div>
                ) : (
                    filteredPlans.map(plan => (
                        <div
                            key={plan.id}
                            onClick={() => {
                                setSelectedPlanId(plan.id);
                                setView('DETAIL');
                            }}
                            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all hover:bg-purple-50 group"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-2xl group-hover:bg-white transition-colors">
                                    <Calendar size={20} />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800 text-sm">{plan.date.split('-').reverse().join('/')} - {plan.province}</p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                                        {plan.sale_ids.length} nhân viên sale
                                    </p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-gray-300" />
                        </div>
                    ))
                )}
            </div>

            {/* Warning Section */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100 bg-orange-50/30">
                <div className="flex items-center gap-2 mb-2">
                    <AlertCircle size={16} className="text-orange-500" />
                    <h3 className="font-bold text-gray-700 text-xs uppercase">Cảnh báo kế hoạch</h3>
                </div>
                <p className="text-[10px] text-gray-500 font-medium leading-relaxed italic">
                    Các kế hoạch giám sát chỉ được thực hiện trên các điểm bán đã được Sale đăng ký và phê duyệt.
                </p>
            </div>
        </div>
    );
}

function CreatePlanForm({ user, onBack, onSave }: { user: User, onBack: () => void, onSave: (p: SupPlanItem) => void }) {
    const [date, setDate] = useState(todayVNDate());
    const [province, setProvince] = useState(user.provinces[0] || '');
    const [selectedSales, setSelectedSales] = useState<string[]>([]);
    const [note, setNote] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Find sales with approved plans for the selected date
    const availableSales = useMemo(() => {
        return db.users.filter(u => u.role === 'SALE' && u.provinces.includes(province));
    }, [province]);

    const toggleSale = (id: string) => {
        setSelectedSales(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const handleSave = () => {
        if (selectedSales.length === 0) return;
        onSave({
            id: Date.now().toString(),
            date,
            province,
            sale_ids: selectedSales,
            note
        });
    };

    return (
        <div className="space-y-4 pb-24">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-800">Tạo kế hoạch giám sát</h2>
            </div>

            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Ngày giám sát</label>
                    <div className="relative mt-1">
                        <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-purple-200 outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Tỉnh/Thành</label>
                    <div className="relative mt-1">
                        <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <select
                            value={province}
                            onChange={e => setProvince(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
                        >
                            {user.provinces.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                </div>

                <div className="relative">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Chọn nhân viên Sale</label>
                    <button
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold flex items-center justify-between focus:ring-2 focus:ring-purple-200 outline-none"
                    >
                        <span className={selectedSales.length > 0 ? 'text-gray-800' : 'text-gray-400'}>
                            {selectedSales.length > 0
                                ? `Đã chọn ${selectedSales.length} nhân viên`
                                : '-- Chọn nhân viên --'}
                        </span>
                        <ChevronRight size={18} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-90' : ''}`} />
                    </button>

                    {showDropdown && (
                        <div className="absolute z-10 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 space-y-1 max-h-60 overflow-y-auto">
                            {availableSales.map(s => (
                                <div
                                    key={s.id}
                                    onClick={() => toggleSale(s.id)}
                                    className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${selectedSales.includes(s.id) ? 'bg-purple-50' : 'hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${selectedSales.includes(s.id) ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-500'
                                            }`}>
                                            {s.name.charAt(0)}
                                        </div>
                                        <p className={`text-xs font-bold ${selectedSales.includes(s.id) ? 'text-purple-700' : 'text-gray-700'}`}>
                                            {text(s.name)}
                                        </p>
                                    </div>
                                    {selectedSales.includes(s.id) && <Check size={14} className="text-purple-600" />}
                                </div>
                            ))}
                            {availableSales.length === 0 && (
                                <p className="text-center py-4 text-xs text-gray-400 italic">Không có sale cho khu vực này</p>
                            )}
                        </div>
                    )}
                </div>

                <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Ghi chú</label>
                    <textarea
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder="Nhập nội dung giám sát..."
                        className="w-full mt-1 p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm resize-none focus:ring-2 focus:ring-purple-200 outline-none"
                        rows={3}
                    />
                </div>
            </div>

            <div className="px-1 pt-2">
                <button
                    onClick={handleSave}
                    disabled={selectedSales.length === 0}
                    className="w-full py-4 bg-purple-600 text-white font-bold rounded-2xl shadow-lg shadow-purple-100 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
                >
                    Lưu kế hoạch giám sát
                </button>
            </div>
        </div>
    );
}

function PlanDetail({ plan, onBack, onUpdate }: { plan: SupPlanItem, onBack: () => void, onUpdate: (p: SupPlanItem) => void }) {
    const [note, setNote] = useState(plan.note);
    const isPast = plan.date < todayVNDate();

    const sales = useMemo(() => {
        return db.getUsers().filter(u => plan.sale_ids.includes(u.id));
    }, [plan.sale_ids]);

    // Consolidated customers from all sales
    const customers = useMemo(() => {
        const allLines: any[] = [];
        plan.sale_ids.forEach(sid => {
            const salePlan = db.visitPlans.find(vp => vp.sale_id === sid && vp.plan_date === plan.date);
            if (salePlan) {
                allLines.push(...db.getPlanLines(salePlan.id).map(l => ({ ...l, saleName: db.getUsers().find(u => u.id === sid)?.name })));
            }
        });
        return allLines;
    }, [plan]);

    return (
        <div className="space-y-4 pb-24">
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <div>
                    <h2 className="text-lg font-bold text-gray-800">Chi tiết kế hoạch</h2>
                    <p className="text-xs text-gray-500 font-medium">Ngày: {plan.date.split('-').reverse().join('/')}</p>
                </div>
            </div>

            {isPast && (
                <div className="bg-gray-100 p-3 rounded-xl border border-gray-200 flex items-center gap-2">
                    <AlertCircle size={16} className="text-gray-500" />
                    <p className="text-[10px] text-gray-500 font-bold uppercase italic">Không thể chỉnh sửa kế hoạch trong quá khứ</p>
                </div>
            )}

            {/* Info Card */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Nhân viên giám sát cùng</h3>
                    <div className="flex flex-wrap gap-2">
                        {sales.map(s => (
                            <div key={s.id} className="flex items-center gap-2 bg-purple-50 px-3 py-1.5 rounded-full border border-purple-100">
                                <div className="w-5 h-5 bg-purple-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                                    {s.name.charAt(0)}
                                </div>
                                <span className="text-xs font-bold text-purple-700">{text(s.name)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ghi chú giám sát</h3>
                    {isPast ? (
                        <p className="p-4 bg-gray-50 rounded-2xl text-sm italic text-gray-500 border border-gray-100">
                            {plan.note || '(Không có ghi chú)'}
                        </p>
                    ) : (
                        <textarea
                            value={note}
                            onChange={e => setNote(e.target.value)}
                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-purple-200 outline-none"
                            rows={3}
                        />
                    )}
                </div>
            </div>

            {/* Customer List */}
            <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">Lộ trình khách hàng hợp nhất</h3>
                {customers.length === 0 ? (
                    <p className="text-center py-6 text-xs text-gray-400 italic">Không có khách hàng nào trong kế hoạch ngày này.</p>
                ) : (
                    <div className="space-y-3">
                        {customers.map((c, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{text(c.customer_name_snapshot)}</p>
                                        <p className="text-[10px] text-gray-400 mt-0.5">{text(c.customer_address_snapshot)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full uppercase">
                                            {text(c.saleName)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {!isPast && (
                <div className="pt-2 sticky bottom-24 bg-gray-50/80 backdrop-blur-sm px-1 py-4">
                    <button
                        onClick={() => onUpdate({ ...plan, note })}
                        className="w-full py-4 bg-purple-600 text-white font-bold rounded-2xl shadow-lg shadow-purple-100 hover:bg-purple-700 transition-all active:scale-[0.98]"
                    >
                        Lưu thay đổi
                    </button>
                </div>
            )}
        </div>
    );
}
