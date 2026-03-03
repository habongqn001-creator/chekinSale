import React, { useState } from 'react';
import { User } from '../../types';
import { ArrowLeft, Plus, X, FileText, Clock, Briefcase, ChevronLeft, ChevronRight, Check, AlertCircle } from 'lucide-react';

interface PhieuDK {
    id: string;
    type: 'Nghỉ phép' | 'Đi trễ/Về sớm' | 'Công tác';
    from_date: string;
    to_date: string;
    reason: string;
    status: 'Chưa duyệt' | 'Đã duyệt';
    created_at: string;
}

// Demo data
const DEMO_PHIEU: PhieuDK[] = [
    { id: '1', type: 'Nghỉ phép', from_date: '2026-03-05', to_date: '2026-03-06', reason: 'Việc gia đình', status: 'Đã duyệt', created_at: '2026-03-01' },
    { id: '2', type: 'Đi trễ/Về sớm', from_date: '2026-03-10', to_date: '2026-03-10', reason: 'Đưa con đi khám bệnh', status: 'Chưa duyệt', created_at: '2026-03-08' },
    { id: '3', type: 'Công tác', from_date: '2026-02-15', to_date: '2026-02-17', reason: 'Công tác Bình Định', status: 'Đã duyệt', created_at: '2026-02-10' },
    { id: '4', type: 'Nghỉ phép', from_date: '2026-02-20', to_date: '2026-02-21', reason: 'Nghỉ ốm', status: 'Chưa duyệt', created_at: '2026-02-18' },
    { id: '5', type: 'Đi trễ/Về sớm', from_date: '2026-01-12', to_date: '2026-01-12', reason: 'Kẹt xe', status: 'Đã duyệt', created_at: '2026-01-10' },
];

const TYPE_ICONS: Record<string, React.ReactNode> = {
    'Nghỉ phép': <FileText size={16} />,
    'Đi trễ/Về sớm': <Clock size={16} />,
    'Công tác': <Briefcase size={16} />,
};

const TYPE_COLORS: Record<string, string> = {
    'Nghỉ phép': 'bg-blue-100 text-blue-700',
    'Đi trễ/Về sớm': 'bg-orange-100 text-orange-700',
    'Công tác': 'bg-purple-100 text-purple-700',
};

function formatDate(d: string) {
    return d.split('-').reverse().join('/');
}

export default function PhieuDangKy({ user, onBack }: { user: User; onBack: () => void }) {
    const [tab, setTab] = useState<'Chưa duyệt' | 'Đã duyệt'>('Chưa duyệt');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [phieuList, setPhieuList] = useState<PhieuDK[]>(DEMO_PHIEU);
    const [showCreate, setShowCreate] = useState(false);

    // New form state
    const [newType, setNewType] = useState<PhieuDK['type']>('Nghỉ phép');
    const [newFrom, setNewFrom] = useState('');
    const [newTo, setNewTo] = useState('');
    const [newReason, setNewReason] = useState('');

    const filtered = phieuList.filter(p => {
        const d = new Date(p.created_at);
        return p.status === tab && d.getMonth() + 1 === month && d.getFullYear() === year;
    });

    const handleMonthNav = (dir: number) => {
        let m = month + dir;
        let y = year;
        if (m > 12) { m = 1; y++; }
        if (m < 1) { m = 12; y--; }
        setMonth(m);
        setYear(y);
    };

    const handleCreate = () => {
        if (!newFrom || !newTo || !newReason.trim()) return;
        const newPhieu: PhieuDK = {
            id: Date.now().toString(),
            type: newType,
            from_date: newFrom,
            to_date: newTo,
            reason: newReason,
            status: 'Chưa duyệt',
            created_at: new Date().toISOString().split('T')[0],
        };
        setPhieuList(prev => [newPhieu, ...prev]);
        setShowCreate(false);
        setNewType('Nghỉ phép');
        setNewFrom('');
        setNewTo('');
        setNewReason('');
        setTab('Chưa duyệt');
    };

    return (
        <div className="space-y-4 pb-20">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-800 flex-1">Phiếu Đăng Ký</h2>
                <button
                    onClick={() => setShowCreate(true)}
                    className="p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1">
                {(['Chưa duyệt', 'Đã duyệt'] as const).map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${tab === t ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* Month/Year Filter */}
            <div className="flex items-center justify-center gap-4 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                <button onClick={() => handleMonthNav(-1)} className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronLeft size={18} className="text-gray-500" />
                </button>
                <span className="text-sm font-semibold text-gray-800 min-w-[120px] text-center">
                    Tháng {month}/{year}
                </span>
                <button onClick={() => handleMonthNav(1)} className="p-1.5 rounded-lg hover:bg-gray-100">
                    <ChevronRight size={18} className="text-gray-500" />
                </button>
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                    <FileText size={40} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Không có phiếu nào</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(p => (
                        <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`p-1.5 rounded-lg ${TYPE_COLORS[p.type]}`}>
                                        {TYPE_ICONS[p.type]}
                                    </span>
                                    <span className="text-sm font-semibold text-gray-800">{p.type}</span>
                                </div>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${p.status === 'Đã duyệt' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {p.status}
                                </span>
                            </div>
                            <div className="text-xs text-gray-500 space-y-1">
                                <p>📅 {formatDate(p.from_date)} → {formatDate(p.to_date)}</p>
                                <p>📝 {p.reason}</p>
                                <p className="text-gray-400">Ngày tạo: {formatDate(p.created_at)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div className="fixed inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
                    <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 animate-slide-up z-50">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">Tạo Phiếu Đăng Ký</h3>
                            <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Type Select */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Loại phiếu</label>
                            <div className="grid grid-cols-3 gap-2 mt-2">
                                {(['Nghỉ phép', 'Đi trễ/Về sớm', 'Công tác'] as PhieuDK['type'][]).map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setNewType(t)}
                                        className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-xs font-medium ${newType === t ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'
                                            }`}
                                    >
                                        <span className={`p-1.5 rounded-lg ${TYPE_COLORS[t]}`}>{TYPE_ICONS[t]}</span>
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Từ ngày</label>
                                <input type="date" value={newFrom} onChange={e => setNewFrom(e.target.value)}
                                    className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Đến ngày</label>
                                <input type="date" value={newTo} onChange={e => setNewTo(e.target.value)}
                                    className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            </div>
                        </div>

                        {/* Reason */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Lý do</label>
                            <textarea value={newReason} onChange={e => setNewReason(e.target.value)}
                                placeholder="Nhập lý do..."
                                rows={3}
                                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none" />
                        </div>

                        <button
                            onClick={handleCreate}
                            disabled={!newFrom || !newTo || !newReason.trim()}
                            className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            Tạo Phiếu
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
