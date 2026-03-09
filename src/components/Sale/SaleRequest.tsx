import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { formatDateVN } from '../../utils';
import { ArrowLeft, Plus, X, Image, Send, ChevronRight } from 'lucide-react';
import { useI18n } from '../../i18nContext';
import { SALE_REQUEST_PROGRESS_STATUS, type SaleRequestProgressStatus } from '../../domain/status';
import { canCreateRequest } from '../../services/permissions';

type RequestStatus = SaleRequestProgressStatus;
type RequestType = 'TECH_SUPPORT' | 'RETURN_GOODS' | 'COMPLAINT' | 'QUOTATION' | 'OTHER';

interface SaleRequestItem {
  id: string;
  type: RequestType;
  customerName: string;
  note: string;
  images: string[];
  status: RequestStatus;
  createdAt: string;
  resultNote?: string;
}

const REQUEST_TYPES: RequestType[] = ['TECH_SUPPORT', 'RETURN_GOODS', 'COMPLAINT', 'QUOTATION', 'OTHER'];

const DEMO_REQUESTS: SaleRequestItem[] = [
  { id: '1', type: 'TECH_SUPPORT', customerName: 'Minh Tam Store', note: 'POS machine error', images: [], status: 'PENDING', createdAt: '2026-03-02' },
  { id: '2', type: 'RETURN_GOODS', customerName: 'Hai Yen Mart', note: 'Packaging issue', images: [], status: 'PROCESSING', createdAt: '2026-02-28' },
  { id: '3', type: 'COMPLAINT', customerName: 'Phuong Nga Shop', note: 'Late delivery', images: [], status: 'DONE', createdAt: '2026-02-20', resultNote: 'Warehouse updated and closed' },
  { id: '4', type: 'QUOTATION', customerName: 'Thanh Phat Agency', note: 'Need new Q2 pricing', images: [], status: 'PENDING', createdAt: '2026-03-01' },
  { id: '5', type: 'TECH_SUPPORT', customerName: 'VinaMart', note: 'Need app training', images: [], status: 'DONE', createdAt: '2026-02-15', resultNote: 'Training completed' },
];

const STATUS_STYLES: Record<RequestStatus, { bg: string }> = {
  [SALE_REQUEST_PROGRESS_STATUS.PENDING]: { bg: 'bg-yellow-100 text-yellow-700' },
  [SALE_REQUEST_PROGRESS_STATUS.PROCESSING]: { bg: 'bg-blue-100 text-blue-700' },
  [SALE_REQUEST_PROGRESS_STATUS.DONE]: { bg: 'bg-green-100 text-green-700' },
};

function formatDate(date: string): string {
  return formatDateVN(date);
}

function statusLabel(status: RequestStatus, t: (key: string, fallback?: string) => string): string {
  if (status === 'PENDING') return t('status.pending');
  if (status === 'PROCESSING') return t('status.processing');
  return t('status.done');
}

function requestTypeLabel(type: RequestType, t: (key: string, fallback?: string) => string): string {
  if (type === 'TECH_SUPPORT') return t('request.techSupport');
  if (type === 'RETURN_GOODS') return t('request.returnGoods');
  if (type === 'COMPLAINT') return t('request.complaint');
  if (type === 'QUOTATION') return t('request.quotation');
  return t('request.other');
}

export default function SaleRequest({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<RequestStatus>(SALE_REQUEST_PROGRESS_STATUS.PENDING);
  const [requests, setRequests] = useState<SaleRequestItem[]>(DEMO_REQUESTS);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<SaleRequestItem | null>(null);

  const [newType, setNewType] = useState<RequestType>('TECH_SUPPORT');
  const [newCustomer, setNewCustomer] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newImages, setNewImages] = useState<string[]>([]);

  const customers = db.getCustomersBySale(user.id);
  const filtered = useMemo(() => requests.filter((r) => r.status === tab), [requests, tab]);

  const handleCreate = () => {
    if (!canCreateRequest(user)) return;
    if (!newCustomer || !newNote.trim()) return;

    const req: SaleRequestItem = {
      id: Date.now().toString(),
      type: newType,
      customerName: newCustomer,
      note: newNote,
      images: newImages,
      status: SALE_REQUEST_PROGRESS_STATUS.PENDING,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRequests((prev) => [req, ...prev]);
    setShowCreate(false);
    setNewType('TECH_SUPPORT');
    setNewCustomer('');
    setNewNote('');
    setNewImages([]);
    setTab(SALE_REQUEST_PROGRESS_STATUS.PENDING);
  };

  const handleImageAdd = () => {
    setNewImages((prev) => [...prev, `image_${prev.length + 1}.jpg`]);
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('request.title')}</h2>
        <button
          onClick={() => canCreateRequest(user) && setShowCreate(true)}
          className="p-2 bg-[#3492ab] text-white rounded-full shadow-lg hover:bg-[#267185] transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex bg-gray-100 rounded-xl p-1">
        {(
          [
            SALE_REQUEST_PROGRESS_STATUS.PENDING,
            SALE_REQUEST_PROGRESS_STATUS.PROCESSING,
            SALE_REQUEST_PROGRESS_STATUS.DONE,
          ] as RequestStatus[]
        ).map((status) => (
          <button
            key={status}
            onClick={() => setTab(status)}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${tab === status ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'}`}
          >
            {statusLabel(status, t)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Send size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">{t('request.noRequests')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedRequest(request)}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{requestTypeLabel(request.type, t)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{request.customerName}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${STATUS_STYLES[request.status].bg}`}>
                  {statusLabel(request.status, t)}
                </span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2">{request.note}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-gray-400">{formatDate(request.createdAt)}</span>
                <ChevronRight size={14} className="text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedRequest(null)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 z-50">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{t('request.details')}</h3>
              <button onClick={() => setSelectedRequest(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">{t('request.type')}:</span>
                <span className="text-sm font-semibold text-gray-800">{requestTypeLabel(selectedRequest.type, t)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">{t('request.customer')}:</span>
                <span className="text-sm text-gray-800">{selectedRequest.customerName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">{t('plan.status')}:</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${STATUS_STYLES[selectedRequest.status].bg}`}>
                  {statusLabel(selectedRequest.status, t)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium">{t('request.createdAt')}:</span>
                <span className="text-sm text-gray-800">{formatDate(selectedRequest.createdAt)}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium">{t('request.note')}:</span>
                <p className="text-sm text-gray-800 mt-1 bg-gray-50 p-3 rounded-lg">{selectedRequest.note}</p>
              </div>
              {selectedRequest.resultNote && (
                <div>
                  <span className="text-xs text-gray-500 font-medium">{t('request.result')}:</span>
                  <p className="text-sm text-green-700 mt-1 bg-green-50 p-3 rounded-lg">{selectedRequest.resultNote}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 z-50 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">{t('request.create')}</h3>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('request.type')}</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as RequestType)}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
              >
                {REQUEST_TYPES.map((type) => (
                  <option key={type} value={type}>{requestTypeLabel(type, t)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('request.customer')}</label>
              <select
                value={newCustomer}
                onChange={(e) => setNewCustomer(e.target.value)}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
              >
                <option value="">-- {t('request.selectCustomer')} --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('request.note')}</label>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder={t('request.enterDetails')}
                rows={4}
                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('request.images')}</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {newImages.map((img, i) => (
                  <div key={img} className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 relative">
                    <Image size={20} className="text-gray-400" />
                    <button
                      onClick={() => setNewImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
                <button
                  onClick={handleImageAdd}
                  className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-400 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            <button
              onClick={handleCreate}
              disabled={!newCustomer || !newNote.trim()}
              className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {t('request.send')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
