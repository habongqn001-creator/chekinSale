import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { ArrowLeft, Plus, X, FileText, Clock, Briefcase, ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18nContext';
import { formatDateTimeVN, formatDateVN } from '../../utils';

type PermitType = 'LEAVE' | 'LATE_EARLY' | 'BUSINESS_TRIP';
type PermitStatus = 'PENDING' | 'APPROVED';
type PermitMethod = 'ONLINE' | 'OFFLINE' | 'DIRECT';

interface PermitItem {
  id: string;
  type: PermitType;
  fromDate: string;
  toDate: string;
  method: PermitMethod;
  reason: string;
  status: PermitStatus;
  createdAt: string;
}

const DEMO_PERMITS: PermitItem[] = [
  { id: '1', type: 'LEAVE', fromDate: '2026-03-05T08:00', toDate: '2026-03-06T17:00', method: 'DIRECT', reason: 'Family work', status: 'APPROVED', createdAt: '2026-03-01' },
  { id: '2', type: 'LATE_EARLY', fromDate: '2026-03-10T08:30', toDate: '2026-03-10T11:00', method: 'ONLINE', reason: 'Hospital visit with child', status: 'PENDING', createdAt: '2026-03-08' },
  { id: '3', type: 'BUSINESS_TRIP', fromDate: '2026-02-15T07:00', toDate: '2026-02-17T18:00', method: 'OFFLINE', reason: 'Business trip', status: 'APPROVED', createdAt: '2026-02-10' },
  { id: '4', type: 'LEAVE', fromDate: '2026-02-20T08:00', toDate: '2026-02-21T17:00', method: 'DIRECT', reason: 'Sick leave', status: 'PENDING', createdAt: '2026-02-18' },
  { id: '5', type: 'LATE_EARLY', fromDate: '2026-01-12T08:00', toDate: '2026-01-12T09:30', method: 'ONLINE', reason: 'Traffic jam', status: 'APPROVED', createdAt: '2026-01-10' },
];

function formatDate(date: string): string {
  return formatDateVN(date);
}

function formatDateTime(date: string): string {
  return formatDateTimeVN(date);
}

function typeIcon(type: PermitType): React.ReactNode {
  if (type === 'LEAVE') return <FileText size={16} />;
  if (type === 'LATE_EARLY') return <Clock size={16} />;
  return <Briefcase size={16} />;
}

function typeColor(type: PermitType): string {
  if (type === 'LEAVE') return 'bg-blue-100 text-blue-700';
  if (type === 'LATE_EARLY') return 'bg-orange-100 text-orange-700';
  return 'bg-purple-100 text-purple-700';
}

function typeLabel(type: PermitType, t: (key: string, fallback?: string) => string): string {
  if (type === 'LEAVE') return t('phieu.leaveType');
  if (type === 'LATE_EARLY') return t('phieu.lateEarly');
  return t('phieu.businessTrip');
}

function statusLabel(status: PermitStatus, t: (key: string, fallback?: string) => string): string {
  return status === 'APPROVED' ? t('status.approved') : t('plan.pending');
}

function methodLabel(method: PermitMethod): string {
  if (method === 'ONLINE') return 'Online';
  if (method === 'OFFLINE') return 'Offline';
  return 'Trực tiếp';
}

export default function PhieuDangKy({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<PermitStatus>('PENDING');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [permitList, setPermitList] = useState<PermitItem[]>(DEMO_PERMITS);
  const [showCreate, setShowCreate] = useState(false);

  const [newType, setNewType] = useState<PermitType>('LEAVE');
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [newMethod, setNewMethod] = useState<PermitMethod>('ONLINE');
  const [newReason, setNewReason] = useState('');

  const filtered = useMemo(() => {
    return permitList.filter((p) => {
      const d = new Date(p.createdAt);
      return p.status === tab && d.getMonth() + 1 === month && d.getFullYear() === year;
    });
  }, [permitList, tab, month, year]);

  const handleMonthNav = (dir: number) => {
    let m = month + dir;
    let y = year;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    if (m < 1) {
      m = 12;
      y -= 1;
    }
    setMonth(m);
    setYear(y);
  };

  const handleCreate = () => {
    if (!newFrom || !newTo || !newReason.trim()) return;

    const newPermit: PermitItem = {
      id: Date.now().toString(),
      type: newType,
      fromDate: newFrom,
      toDate: newTo,
      method: newMethod,
      reason: newReason,
      status: 'PENDING',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setPermitList((prev) => [newPermit, ...prev]);
    setShowCreate(false);
    setNewType('LEAVE');
    setNewFrom('');
    setNewTo('');
    setNewMethod('ONLINE');
    setNewReason('');
    setTab('PENDING');
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('phieu.title')}</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="p-2 bg-[#3492ab] text-white rounded-full shadow-lg hover:bg-[#267185] transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex bg-gray-100 rounded-xl p-1">
        {(['PENDING', 'APPROVED'] as PermitStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => setTab(status)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${tab === status ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'}`}
          >
            {statusLabel(status, t)}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
        <button onClick={() => handleMonthNav(-1)} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={18} className="text-gray-500" />
        </button>
        <span className="text-sm font-semibold text-gray-800 min-w-[120px] text-center">
          {t('common.month')} {month}/{year}
        </span>
        <button onClick={() => handleMonthNav(1)} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronRight size={18} className="text-gray-500" />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <FileText size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">{t('phieu.noPhieu')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((permit) => (
            <div key={permit.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`p-1.5 rounded-lg ${typeColor(permit.type)}`}>
                    {typeIcon(permit.type)}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">{typeLabel(permit.type, t)}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${permit.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {statusLabel(permit.status, t)}
                </span>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>{formatDateTime(permit.fromDate)} {'->'} {formatDateTime(permit.toDate)}</p>
                <p>Hình thức: {methodLabel(permit.method)}</p>
                <p>{permit.reason}</p>
                <p className="text-gray-400">{t('phieu.createdAt')}: {formatDate(permit.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 animate-slide-up z-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{t('phieu.create')}</h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Loại đăng ký *</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as PermitType)}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
              >
                {(['LEAVE', 'LATE_EARLY', 'BUSINESS_TRIP'] as PermitType[]).map((type) => (
                  <option key={type} value={type}>{typeLabel(type, t)}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Từ Ngày</label>
                <input
                  type="datetime-local"
                  value={newFrom}
                  onChange={(e) => setNewFrom(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Đến Ngày</label>
                <input
                  type="datetime-local"
                  value={newTo}
                  onChange={(e) => setNewTo(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Hình thức *</label>
              <select
                value={newMethod}
                onChange={(e) => setNewMethod(e.target.value as PermitMethod)}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
              >
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline</option>
                <option value="DIRECT">Trực tiếp</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Diễn Giải *</label>
              <textarea
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Nhập diễn giải"
                rows={3}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none"
              />
            </div>

            <button
              onClick={handleCreate}
              disabled={!newFrom || !newTo || !newReason.trim()}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {t('phieu.create')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
