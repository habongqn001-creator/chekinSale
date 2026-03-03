import React, { useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { ArrowLeft, Plus, X, Image, Send, ChevronRight } from 'lucide-react';

interface SaleRequestItem {
    id: string;
    type: string;
    customer_name: string;
    note: string;
    images: string[];
    status: 'Chờ xử lý' | 'Đang xử lý' | 'Đã xử lý';
    created_at: string;
    result_note?: string;
}

const REQUEST_TYPES = ['Hỗ trợ kỹ thuật', 'Đổi trả hàng', 'Khiếu nại', 'Yêu cầu báo giá', 'Khác'];

const DEMO_REQUESTS: SaleRequestItem[] = [
    { id: '1', type: 'Hỗ trợ kỹ thuật', customer_name: 'Tạp hóa Minh Tâm', note: 'Máy POS lỗi, cần hỗ trợ sửa', images: [], status: 'Chờ xử lý', created_at: '2026-03-02' },
    { id: '2', type: 'Đổi trả hàng', customer_name: 'Siêu thị Hải Yến', note: 'Lô hàng bị lỗi in sai date', images: [], status: 'Đang xử lý', created_at: '2026-02-28' },
    { id: '3', type: 'Khiếu nại', customer_name: 'Cửa hàng Phương Nga', note: 'Giao hàng chậm 3 ngày', images: [], status: 'Đã xử lý', created_at: '2026-02-20', result_note: 'Đã liên hệ kho và xử lý xong' },
    { id: '4', type: 'Yêu cầu báo giá', customer_name: 'Đại lý Thành Phát', note: 'Yêu cầu báo giá mới cho Q2', images: [], status: 'Chờ xử lý', created_at: '2026-03-01' },
    { id: '5', type: 'Hỗ trợ kỹ thuật', customer_name: 'Cửa hàng VinaMart', note: 'Cần đào tạo nhân viên sử dụng app', images: [], status: 'Đã xử lý', created_at: '2026-02-15', result_note: 'Đã đào tạo xong ngày 18/02' },
];

const STATUS_STYLES: Record<string, { bg: string; dot: string }> = {
    'Chờ xử lý': { bg: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' },
    'Đang xử lý': { bg: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    'Đã xử lý': { bg: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
};

function formatDate(d: string) {
    return d.split('-').reverse().join('/');
}

export default function SaleRequest({ user, onBack }: { user: User; onBack: () => void }) {
    const [tab, setTab] = useState<SaleRequestItem['status']>('Chờ xử lý');
    const [requests, setRequests] = useState<SaleRequestItem[]>(DEMO_REQUESTS);
    const [showCreate, setShowCreate] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<SaleRequestItem | null>(null);

    // Form state
    const [newType, setNewType] = useState(REQUEST_TYPES[0]);
    const [newCustomer, setNewCustomer] = useState('');
    const [newNote, setNewNote] = useState('');
    const [newImages, setNewImages] = useState<string[]>([]);

    const customers = db.getCustomersBySale(user.id);
    const filtered = requests.filter(r => r.status === tab);

    const handleCreate = () => {
        if (!newCustomer || !newNote.trim()) return;
        const req: SaleRequestItem = {
            id: Date.now().toString(),
            type: newType,
            customer_name: newCustomer,
            note: newNote,
            images: newImages,
            status: 'Chờ xử lý',
            created_at: new Date().toISOString().split('T')[0],
        };
        setRequests(prev => [req, ...prev]);
        setShowCreate(false);
        setNewType(REQUEST_TYPES[0]);
        setNewCustomer('');
        setNewNote('');
        setNewImages([]);
        setTab('Chờ xử lý');
    };

    const handleImageAdd = () => {
        // Simulate adding an image placeholder
        setNewImages(prev => [...prev, `image_${prev.length + 1}.jpg`]);
    };

    return (
        <div className="space-y-4 pb-20">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h2 className="text-xl font-bold text-gray-800 flex-1">Request</h2>
                <button
                    onClick={() => setShowCreate(true)}
                    className="p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* 3 Tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1">
                {(['Chờ xử lý', 'Đang xử lý', 'Đã xử lý'] as SaleRequestItem['status'][]).map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${tab === t ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                            }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                    <Send size={40} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Không có request nào</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(r => (
                        <div
                            key={r.id}
                            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => setSelectedRequest(r)}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">{r.type}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{r.customer_name}</p>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${STATUS_STYLES[r.status].bg}`}>
                                    {r.status}
                                </span>
                            </div>
                            <p className="text-xs text-gray-600 line-clamp-2">{r.note}</p>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-gray-400">{formatDate(r.created_at)}</span>
                                <ChevronRight size={14} className="text-gray-400" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Detail Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedRequest(null)} />
                    <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 z-50">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">Chi tiết Request</h3>
                            <button onClick={() => setSelectedRequest(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 font-medium">Loại:</span>
                                <span className="text-sm font-semibold text-gray-800">{selectedRequest.type}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 font-medium">Khách hàng:</span>
                                <span className="text-sm text-gray-800">{selectedRequest.customer_name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 font-medium">Trạng thái:</span>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${STATUS_STYLES[selectedRequest.status].bg}`}>
                                    {selectedRequest.status}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500 font-medium">Ngày tạo:</span>
                                <span className="text-sm text-gray-800">{formatDate(selectedRequest.created_at)}</span>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 font-medium">Ghi chú:</span>
                                <p className="text-sm text-gray-800 mt-1 bg-gray-50 p-3 rounded-lg">{selectedRequest.note}</p>
                            </div>
                            {selectedRequest.result_note && (
                                <div>
                                    <span className="text-xs text-gray-500 font-medium">Kết quả xử lý:</span>
                                    <p className="text-sm text-green-700 mt-1 bg-green-50 p-3 rounded-lg">{selectedRequest.result_note}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Create Modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-end justify-center">
                    <div className="fixed inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
                    <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 z-50 max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">Tạo Request mới</h3>
                            <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Request Type */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Loại Request</label>
                            <select
                                value={newType}
                                onChange={e => setNewType(e.target.value)}
                                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                            >
                                {REQUEST_TYPES.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* Customer */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Khách hàng</label>
                            <select
                                value={newCustomer}
                                onChange={e => setNewCustomer(e.target.value)}
                                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                            >
                                <option value="">-- Chọn khách hàng --</option>
                                {customers.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Note */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ghi chú</label>
                            <textarea
                                value={newNote}
                                onChange={e => setNewNote(e.target.value)}
                                placeholder="Nhập chi tiết request..."
                                rows={4}
                                className="w-full mt-1 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm resize-none"
                            />
                        </div>

                        {/* Images */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Hình ảnh</label>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {newImages.map((img, i) => (
                                    <div key={i} className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 relative">
                                        <Image size={20} className="text-gray-400" />
                                        <button
                                            onClick={() => setNewImages(prev => prev.filter((_, idx) => idx !== i))}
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
                            Gửi Request
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
