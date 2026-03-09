import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, PackageSearch, Search, X } from 'lucide-react';
import { User } from '../../types';
import { db } from '../../data';
import { useI18n } from '../../i18nContext';
import { formatDateVN, todayVNDate } from '../../utils';
import { getVisibleOrders } from '../../services/selectors';

type DeliveryLineStatus = 'PENDING' | 'DELIVERED';
type DeliveryOrderStatus = 'NOT_DELIVERED' | 'PARTIAL';

interface DeliveryLineItem {
  id: string;
  productName: string;
  quantity: number;
  expectedDate: string;
  status: DeliveryLineStatus;
  isOverdue: boolean;
}

interface DeliveryOrderItem {
  id: string;
  customerName: string;
  createdAt: string;
  saleName: string;
  status: DeliveryOrderStatus;
  isOverdue: boolean;
  lines: DeliveryLineItem[];
}

function hashNumber(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function addDays(date: string, days: number): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return todayVNDate();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function orderStatusLabel(status: DeliveryOrderStatus, t: (key: string, fallback?: string) => string): string {
  return status === 'PARTIAL'
    ? t('delivery.partial', 'Giao dở dang')
    : t('delivery.notDelivered', 'Chưa giao');
}

function lineStatusLabel(status: DeliveryLineStatus, t: (key: string, fallback?: string) => string): string {
  return status === 'DELIVERED'
    ? t('delivery.delivered', 'Đã giao')
    : t('delivery.notDelivered', 'Chưa giao');
}

export default function DeliveryTable({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [searchInput, setSearchInput] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrderItem | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearchKeyword(searchInput.trim().toLowerCase()), 180);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const deliveryOrders = useMemo<DeliveryOrderItem[]>(() => {
    const products = db.getProducts();
    const users = db.getUsers();
    const activeOrders = getVisibleOrders(db.orders, db.customers, user);

    const today = todayVNDate();

    return activeOrders
      .map((order) => {
        const customer = db.getCustomerById(order.customer_id);
        const sale = users.find((u) => u.id === order.sale_id);
        const lines = (order.lines || []).map((line, idx) => {
          const lineHash = hashNumber(`${order.id}_${line.id}_${line.product_id}`);
          const expectedDate = addDays(order.requested_time, 2 + (idx % 3));
          const delivered = lineHash % 3 === 0;
          const status: DeliveryLineStatus = delivered ? 'DELIVERED' : 'PENDING';
          const isOverdue = status === 'PENDING' && expectedDate < today;
          return {
            id: line.id,
            productName: products.find((p) => p.id === line.product_id)?.name || line.product_id,
            quantity: line.qty,
            expectedDate,
            status,
            isOverdue,
          };
        });

        const pendingLines = lines.filter((line) => line.status === 'PENDING').length;
        const deliveredLines = lines.length - pendingLines;
        if (lines.length === 0 || pendingLines === 0) return null;

        const status: DeliveryOrderStatus = deliveredLines > 0 ? 'PARTIAL' : 'NOT_DELIVERED';
        const isOverdue = lines.some((line) => line.isOverdue);

        return {
          id: order.id,
          customerName: customer?.name || order.customer_id,
          createdAt: order.requested_time,
          saleName: sale?.name || order.sale_id,
          status,
          isOverdue,
          lines,
        };
      })
      .filter((item): item is DeliveryOrderItem => Boolean(item))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [user.id, user.provinces, user.role]);

  const filtered = useMemo(() => {
    if (!searchKeyword) return deliveryOrders;
    return deliveryOrders.filter((order) => {
      const text = `${order.id} ${order.customerName} ${order.saleName}`.toLowerCase();
      return text.includes(searchKeyword);
    });
  }, [deliveryOrders, searchKeyword]);

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('delivery.title')}</h2>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-3 py-2 flex items-center gap-2">
        <Search size={16} className="text-gray-400" />
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t('delivery.search', 'Tìm theo mã đơn, khách hàng, sale...')}
          className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <PackageSearch size={40} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm">{t('delivery.empty', 'Không có đơn hàng phù hợp.')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => setSelectedOrder(order)}
              className={`w-full text-left bg-white rounded-xl p-4 shadow-sm border transition-colors ${
                order.isOverdue
                  ? 'border-red-200 bg-red-50/40 hover:bg-red-50/60'
                  : 'border-gray-100 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-gray-800">#{order.id}</p>
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${
                    order.status === 'PARTIAL'
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {orderStatusLabel(order.status, t)}
                </span>
              </div>
              <p className="text-sm text-gray-700 mt-1">{order.customerName}</p>
              <div className="mt-1 text-xs text-gray-500 space-y-0.5">
                <p>{t('delivery.createdAt', 'Ngày tạo')}: {formatDateVN(order.createdAt)}</p>
                <p>{t('delivery.sale', 'Sale')}: {order.saleName}</p>
              </div>
              {order.isOverdue && (
                <p className="mt-2 text-xs font-semibold text-red-600">{t('delivery.overdue', 'Đơn đang trễ so với dự kiến')}</p>
              )}
            </button>
          ))}
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedOrder(null)} />
          <div className="relative bg-white w-full max-w-md rounded-t-2xl p-5 space-y-4 animate-slide-up z-50 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800">#{selectedOrder.id}</h3>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-lg hover:bg-gray-100">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="text-sm text-gray-700 space-y-1">
              <p className="font-semibold">{selectedOrder.customerName}</p>
              <p className="text-xs text-gray-500">{t('delivery.createdAt', 'Ngày tạo')}: {formatDateVN(selectedOrder.createdAt)}</p>
              <p className="text-xs text-gray-500">{t('delivery.sale', 'Sale')}: {selectedOrder.saleName}</p>
            </div>

            <div className="space-y-2">
              {selectedOrder.lines.map((line) => (
                <div
                  key={line.id}
                  className={`rounded-xl border p-3 ${
                    line.isOverdue ? 'border-red-200 bg-red-50/40' : 'border-gray-100 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-800">{line.productName}</p>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        line.status === 'DELIVERED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {lineStatusLabel(line.status, t)}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-gray-600 space-y-0.5">
                    <p>{t('delivery.qty', 'Số lượng')}: {line.quantity}</p>
                    <p>{t('delivery.expectedDate', 'Ngày giao dự kiến')}: {formatDateVN(line.expectedDate)}</p>
                  </div>
                  {line.isOverdue && (
                    <p className="mt-1 text-xs font-semibold text-red-600">{t('delivery.overdueLine', 'Dòng hàng đang trễ leadtime')}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
