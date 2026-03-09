import React, { useMemo, useState } from 'react';
import { ArrowLeft, Briefcase, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { User } from '../../types';
import { useI18n } from '../../i18nContext';
import { formatCurrency, formatDateVN } from '../../utils';

type ProposalStatus = 'PENDING' | 'APPROVED';
type WorkCondition = 'NORMAL' | 'URGENT' | 'SPECIAL';

interface TripProposalItem {
  id: string;
  fromDate: string;
  toDate: string;
  reason: string;
  address: string;
  condition: WorkCondition;
  transportFee: number;
  lodgingFee: number;
  allowanceFee: number;
  status: ProposalStatus;
  createdAt: string;
}

const DEMO_PROPOSALS: TripProposalItem[] = [
  {
    id: 'ct1',
    fromDate: '2026-03-08',
    toDate: '2026-03-09',
    reason: 'Làm việc với đại lý mới',
    address: 'Nha Trang, Khánh Hòa',
    condition: 'NORMAL',
    transportFee: 300000,
    lodgingFee: 400000,
    allowanceFee: 250000,
    status: 'PENDING',
    createdAt: '2026-03-05',
  },
  {
    id: 'ct2',
    fromDate: '2026-02-20',
    toDate: '2026-02-21',
    reason: 'Hỗ trợ sự kiện bán hàng',
    address: 'Cam Ranh, Khánh Hòa',
    condition: 'URGENT',
    transportFee: 250000,
    lodgingFee: 350000,
    allowanceFee: 200000,
    status: 'APPROVED',
    createdAt: '2026-02-15',
  },
];

function conditionLabel(condition: WorkCondition, t: (key: string, fallback?: string) => string): string {
  if (condition === 'URGENT') return t('tripProposal.conditionUrgent', 'Khẩn');
  if (condition === 'SPECIAL') return t('tripProposal.conditionSpecial', 'Đặc biệt');
  return t('tripProposal.conditionNormal', 'Thông thường');
}

function statusLabel(status: ProposalStatus, t: (key: string, fallback?: string) => string): string {
  if (status === 'APPROVED') return t('tripProposal.approved', 'Đã duyệt');
  return t('tripProposal.pending', 'Chưa duyệt');
}

export default function CongTacDeXuat({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<ProposalStatus>('PENDING');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [proposalList, setProposalList] = useState<TripProposalItem[]>(DEMO_PROPOSALS);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<TripProposalItem | null>(null);

  const [newFromDate, setNewFromDate] = useState('');
  const [newToDate, setNewToDate] = useState('');
  const [newReason, setNewReason] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCondition, setNewCondition] = useState<WorkCondition>('NORMAL');
  const [newTransportFee, setNewTransportFee] = useState('');
  const [newLodgingFee, setNewLodgingFee] = useState('');
  const [newAllowanceFee, setNewAllowanceFee] = useState('');

  const canFillDetails = Boolean(newFromDate && newToDate);

  const filtered = useMemo(() => {
    return proposalList.filter((p) => {
      const d = new Date(p.createdAt);
      return p.status === tab && d.getMonth() + 1 === month && d.getFullYear() === year;
    });
  }, [proposalList, tab, month, year]);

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

  const resetForm = () => {
    setNewFromDate('');
    setNewToDate('');
    setNewReason('');
    setNewAddress('');
    setNewCondition('NORMAL');
    setNewTransportFee('');
    setNewLodgingFee('');
    setNewAllowanceFee('');
  };

  const handleCreate = () => {
    if (!newFromDate || !newToDate) return;
    if (!newReason.trim() || !newAddress.trim()) return;
    if (!newTransportFee || !newLodgingFee || !newAllowanceFee) return;

    const newProposal: TripProposalItem = {
      id: Date.now().toString(),
      fromDate: newFromDate,
      toDate: newToDate,
      reason: newReason.trim(),
      address: newAddress.trim(),
      condition: newCondition,
      transportFee: Number(newTransportFee),
      lodgingFee: Number(newLodgingFee),
      allowanceFee: Number(newAllowanceFee),
      status: 'PENDING',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setProposalList((prev) => [newProposal, ...prev]);
    setTab('PENDING');
    setShowCreate(false);
    resetForm();
  };

  const isCreateDisabled =
    !newFromDate ||
    !newToDate ||
    !newReason.trim() ||
    !newAddress.trim() ||
    !newTransportFee ||
    !newLodgingFee ||
    !newAllowanceFee;

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('tripProposal.title')}</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="p-2 bg-[#3492ab] text-white rounded-full shadow-lg hover:bg-[#267185] transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex bg-gray-100 rounded-xl p-1">
        {(['PENDING', 'APPROVED'] as ProposalStatus[]).map((status) => (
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
          <Briefcase size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">{t('tripProposal.empty', 'Không có phiếu nào.')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((proposal) => (
            <button
              key={proposal.id}
              type="button"
              onClick={() => setSelectedProposal(proposal)}
              className="w-full text-left bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-2 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-gray-800">
                  {formatDateVN(proposal.fromDate)} - {formatDateVN(proposal.toDate)}
                </p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${proposal.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {statusLabel(proposal.status, t)}
                </span>
              </div>
              <p className="text-xs text-gray-500">{proposal.address}</p>
            </button>
          ))}
        </div>
      )}

      {selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedProposal(null)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 animate-slide-up z-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{t('tripProposal.detail', 'Chi tiết đề xuất')}</h3>
              <button onClick={() => setSelectedProposal(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-gray-800">
                  {formatDateVN(selectedProposal.fromDate)} - {formatDateVN(selectedProposal.toDate)}
                </p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${selectedProposal.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {statusLabel(selectedProposal.status, t)}
                </span>
              </div>
              <p>{selectedProposal.reason}</p>
              <p className="text-gray-600">{selectedProposal.address}</p>
              <div className="border-t border-gray-100 pt-2 space-y-1 text-gray-600">
                <p>{t('tripProposal.workCondition', 'Điều kiện công tác')}: {conditionLabel(selectedProposal.condition, t)}</p>
                <p>{t('tripProposal.transportFee', 'Phí di chuyển')}: {formatCurrency(selectedProposal.transportFee)}</p>
                <p>{t('tripProposal.lodgingFee', 'Phí lưu trú')}: {formatCurrency(selectedProposal.lodgingFee)}</p>
                <p>{t('tripProposal.allowanceFee', 'Công tác phí')}: {formatCurrency(selectedProposal.allowanceFee)}</p>
                <p className="text-gray-400">{t('phieu.createdAt')}: {formatDateVN(selectedProposal.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 animate-slide-up z-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{t('tripProposal.create', 'Tạo đề xuất công tác')}</h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('phieu.fromDate')} *</label>
                <input
                  type="date"
                  value={newFromDate}
                  onChange={(e) => setNewFromDate(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('phieu.toDate')} *</label>
                <input
                  type="date"
                  value={newToDate}
                  onChange={(e) => setNewToDate(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className={`${canFillDetails ? '' : 'opacity-50 pointer-events-none select-none'} space-y-3`}>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.reason', 'Lý do công tác')} *</label>
                <textarea
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  rows={2}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.address', 'Địa chỉ công tác')} *</label>
                <textarea
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  rows={2}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.workCondition', 'Điều kiện công tác')} *</label>
                <select
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value as WorkCondition)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                >
                  <option value="NORMAL">{conditionLabel('NORMAL', t)}</option>
                  <option value="URGENT">{conditionLabel('URGENT', t)}</option>
                  <option value="SPECIAL">{conditionLabel('SPECIAL', t)}</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.transportFee', 'Phí di chuyển')} *</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={newTransportFee}
                  onChange={(e) => setNewTransportFee(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.lodgingFee', 'Phí lưu trú')} *</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={newLodgingFee}
                  onChange={(e) => setNewLodgingFee(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('tripProposal.allowanceFee', 'Công tác phí')} *</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={newAllowanceFee}
                  onChange={(e) => setNewAllowanceFee(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
              </div>
            </div>

            {!canFillDetails && (
              <p className="text-xs text-amber-600 font-medium">
                {t('tripProposal.dateRequiredHint', 'Vui lòng nhập Từ ngày và Đến ngày để mở các trường còn lại.')}
              </p>
            )}

            <button
              onClick={handleCreate}
              disabled={isCreateDisabled}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {t('tripProposal.create', 'Tạo đề xuất công tác')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
