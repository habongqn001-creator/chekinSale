import React, { useState, useEffect } from 'react';
import { User, Customer, Visit, Task, Product, CartItem, OrderRequest, OrderRequestLine } from '../../types';
import { db } from '../../data';
import { text, normalizeTier, formatCurrency, todayVNDate, addDays, formatDateVN, formatDateTimeVN } from '../../utils';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import { 
  ArrowLeft, 
  Phone, 
  MapPin, 
  ShoppingCart, 
  Search,
  ChevronDown,
  ChevronUp,
  History,
  ShoppingBag,
  Package,
  ClipboardList,
  User as UserIcon,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface Props {
  user: User;
  customerId: string;
  onBack: () => void;
}

type Tab = 'Profile' | 'Task' | 'Product' | 'Order' | 'History' | 'Purchases';

export default function CustomerDetail({ user, customerId, onBack }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('Profile');
  const [customer, setCustomer] = useState<Customer | undefined>(undefined);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const c = db.getCustomerById(customerId);
    setCustomer(c);
  }, [customerId, refreshTrigger]);

  if (!customer) return <div className="p-4">Customer not found</div>;

  const refresh = () => setRefreshTrigger(prev => prev + 1);

  // Computed info for header
  const visitsToday = db.getVisitsByCustomer(user.id, customerId).filter(v => v.checkin_time.startsWith(todayVNDate())).length;
  const openTasks = db.getTasksByCustomer(user.id, customerId).filter(t => t.status === 'Open' || t.status === 'Đang xử lý').length;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'Profile', label: 'Profile', icon: <UserIcon size={14} /> },
    { id: 'Task', label: 'Task', icon: <ClipboardList size={14} /> },
    { id: 'Product', label: 'Product', icon: <Package size={14} /> },
    { id: 'Order', label: 'Order', icon: <ShoppingCart size={14} /> },
    { id: 'History', label: 'History', icon: <History size={14} /> },
    { id: 'Purchases', label: 'Purchases', icon: <ShoppingBag size={14} /> },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
      {/* Header (Top 1/3) */}
      <div className="bg-white shadow-sm z-10 flex-shrink-0 p-4 border-b border-gray-200">
        <div className="flex items-start gap-3">
          <button onClick={onBack} className="mt-1 p-1 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <h2 className="text-lg font-bold text-gray-900 leading-tight">{text(customer.name)}</h2>
              <div className="flex flex-col items-end gap-1">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold uppercase rounded-full border border-blue-200">
                  {text(normalizeTier(customer.tier))}
                </span>
                <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${
                    customer.transaction_status === 'Đang giao dịch' ? 'bg-green-50 text-green-700 border-green-100' : 
                    customer.transaction_status === 'Mới' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                    'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {text(customer.transaction_status)}
                </span>
              </div>
            </div>
            
            <div className="mt-2 space-y-1">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Phone size={12} className="text-gray-400" />
                <span>{text(customer.phone)}</span>
              </div>
              <div className="flex items-start gap-2 text-xs text-gray-500">
                <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-1">{text(customer.address)}, {text(customer.district)}, {text(customer.province)}</span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-end">
                <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Công nợ hiện tại</p>
                    <p className="text-base font-bold text-red-600">{formatCurrency(customer.current_ar_debt || 0)}</p>
                </div>
                <div className="flex gap-2">
                  <div className="text-center px-2 py-1 bg-gray-50 rounded border border-gray-100">
                    <p className="text-[9px] text-gray-400 uppercase">Visits</p>
                    <p className="text-xs font-bold text-gray-700">{text(visitsToday)}</p>
                  </div>
                  <div className="text-center px-2 py-1 bg-gray-50 rounded border border-gray-100">
                    <p className="text-[9px] text-gray-400 uppercase">Tasks</p>
                    <p className="text-xs font-bold text-gray-700">{text(openTasks)}</p>
                  </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Header - Scrollable */}
      <div className="flex bg-white border-b border-gray-200 overflow-x-auto no-scrollbar sticky top-0 z-10">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex-shrink-0 px-4 py-3 text-[10px] font-bold uppercase tracking-tight transition-all relative flex flex-col items-center gap-1 min-w-[80px] ${
              activeTab === t.id 
                ? 'text-blue-600 bg-blue-50/50' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            {t.icon}
            {t.label}
            {activeTab === t.id && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600"></span>
            )}
          </button>
        ))}
      </div>

      {/* Tabs Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-[76px]">
        {activeTab === 'Profile' && <ProfileTab user={user} customer={customer} onUpdate={refresh} />}
        {activeTab === 'Task' && <TaskTab user={user} customer={customer} onUpdate={refresh} />}
        {activeTab === 'Product' && <ProductTab user={user} customer={customer} />}
        {activeTab === 'Order' && <OrderTab user={user} customer={customer} />}
        {activeTab === 'History' && <HistoryTab user={user} customer={customer} />}
        {activeTab === 'Purchases' && <PurchasesTab user={user} customer={customer} />}
      </div>
    </div>
  );
}

// --- TABS ---

function ProfileTab({ user, customer, onUpdate }: { user: User, customer: Customer, onUpdate: () => void }) {
  const isSale = user.role === 'SALE';
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: customer.phone,
    address: customer.address,
    transaction_status: customer.transaction_status
  });

  const handleSave = () => {
    const updated = { ...customer, ...formData };
    db.updateCustomer(updated);
    setIsEditing(false);
    onUpdate();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Thông tin chi tiết</h3>
          {isSale && (
            <button 
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="text-xs font-bold text-blue-600 px-3 py-1 bg-blue-50 rounded-full border border-blue-100"
            >
              {isEditing ? 'Lưu' : 'Chỉnh sửa'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <ProfileField label="Tên khách hàng" value={customer.name} />
          
          {isEditing ? (
            <>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Số điện thoại</label>
                <input 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Địa chỉ</label>
                <input 
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Trạng thái giao dịch</label>
                <select 
                  value={formData.transaction_status}
                  onChange={e => setFormData({...formData, transaction_status: e.target.value as any})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="Đang giao dịch">Đang giao dịch</option>
                  <option value="Ngừng giao dịch">Ngừng giao dịch</option>
                  <option value="Mới">Mới</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <ProfileField label="Số điện thoại" value={customer.phone} />
              <ProfileField label="Địa chỉ" value={`${customer.address}, ${customer.district}, ${customer.province}`} />
              <ProfileField label="Trạng thái giao dịch" value={customer.transaction_status} />
            </>
          )}

          <ProfileField label="Hạng khách hàng" value={customer.tier} />
          <ProfileField label="Tổng công nợ" value={formatCurrency(customer.current_ar_debt || 0)} valueClass="text-red-600 font-bold" />
          
          {user.role === 'SUP' && (
            <ProfileField label="Nhân viên quản lý" value={customer.owner_sale_id} />
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileField({ label, value, valueClass = "text-gray-800" }: { label: string, value: string | number, valueClass?: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">{label}</p>
      <p className={`text-sm ${valueClass}`}>{text(value)}</p>
    </div>
  );
}

function TaskTab({ user, customer, onUpdate }: { user: User, customer: Customer, onUpdate: () => void }) {
  const isSale = user.role === 'SALE';
  const today = todayVNDate();
  const plus3Days = addDays(today, 3);
  
  const allTasks = db.getTasksByCustomer(user.id, customer.id);
  
  const activeTasks = allTasks.filter(t => {
      const isProcessing = t.status === 'Open' || t.status === 'Đang xử lý';
      const isDueSoon = t.due_date <= plus3Days;
      return isProcessing && isDueSoon;
  }).sort((a, b) => a.due_date.localeCompare(b.due_date));

  const completedTasks = allTasks.filter(t => t.status === 'Done' || t.status === 'Hoàn Thành')
    .sort((a, b) => b.due_date.localeCompare(a.due_date));

  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<string>('');
  const [editResult, setEditResult] = useState<string>('');
  const [editNote, setEditNote] = useState<string>('');

  const handleExpand = (t: Task) => {
      if (!isSale) return; // SUP read-only
      if (expandedTaskId === t.id) {
          setExpandedTaskId(null);
      } else {
          setExpandedTaskId(t.id);
          setEditStatus(t.status === 'Open' ? 'Đang xử lý' : t.status);
          setEditResult(t.result || 'Thành Công');
          setEditNote(t.result_note || '');
      }
  };

  const handleSave = (t: Task) => {
      if (editStatus === 'Hoàn Thành') {
          if (!editResult || !editNote) {
              alert("Vui lòng nhập kết quả và mô tả");
              return;
          }
      }
      
      const updated: Task = {
          ...t,
          status: editStatus as any,
          result: editStatus === 'Hoàn Thành' ? editResult as any : undefined,
          result_note: editNote,
          completed_at_server: editStatus === 'Hoàn Thành' ? new Date().toISOString() : undefined
      };
      
      db.updateTask(updated);
      setExpandedTaskId(null);
      onUpdate();
  };

  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Đang xử lý (≤ +3 ngày)</h3>
        <div className="space-y-3">
          {activeTasks.length === 0 && <p className="text-xs text-gray-400 italic py-2">Không có task nào.</p>}
          {activeTasks.map(t => {
            const isOverdue = t.due_date < today;
            const isExpanded = expandedTaskId === t.id;
            return (
              <div key={t.id} className={`bg-white rounded-xl border shadow-sm transition-all ${isOverdue ? 'border-l-4 border-l-red-500' : 'border-gray-200'}`}>
                <div onClick={() => handleExpand(t)} className={`p-3 flex justify-between items-start ${isSale ? 'cursor-pointer' : ''}`}>
                  <div>
                    <h4 className={`text-sm font-bold ${isOverdue ? 'text-red-700' : 'text-gray-800'}`}>{text(t.title)}</h4>
                    <div className="flex gap-2 mt-1">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${t.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                        {text(t.priority)}
                      </span>
                      <span className={`text-[9px] font-bold ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                        Hạn: {text(t.due_date)}
                      </span>
                    </div>
                  </div>
                  {isSale && (isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />)}
                </div>
                {isExpanded && isSale && (
                  <div className="px-3 pb-3 pt-0 bg-gray-50 border-t border-gray-100 rounded-b-xl space-y-3 pt-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Trạng thái</label>
                      <div className="flex gap-2">
                        {['Đang xử lý', 'Hoàn Thành'].map(s => (
                          <button 
                            key={s}
                            onClick={() => setEditStatus(s)}
                            className={`flex-1 py-2 text-xs font-bold rounded border ${editStatus === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    {editStatus === 'Hoàn Thành' && (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Kết quả</label>
                          <select value={editResult} onChange={e => setEditResult(e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded bg-white">
                            <option value="Thành Công">Thành Công</option>
                            <option value="Không Thành Công">Không Thành Công</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Mô tả kết quả (*)</label>
                          <textarea value={editNote} onChange={e => setEditNote(e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded h-16" />
                        </div>
                      </>
                    )}
                    <button onClick={() => handleSave(t)} className="w-full py-2 bg-blue-600 text-white font-bold rounded-lg text-sm shadow-md">Lưu cập nhật</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Đã hoàn thành</h3>
        <div className="space-y-2">
          {completedTasks.length === 0 && <p className="text-xs text-gray-400 italic py-2">Chưa có task hoàn thành.</p>}
          {completedTasks.map(t => (
            <div key={t.id} className="bg-gray-50 p-3 rounded-lg border border-gray-200 opacity-80">
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-medium text-gray-600 line-through">{text(t.title)}</h4>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${t.result === 'Thành Công' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {text(t.result)}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Hoàn thành: {t.completed_at_server ? formatDateVN(t.completed_at_server) : formatDateVN(t.due_date)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ProductTab({ user, customer }: { user: User, customer: Customer }) {
  const isSale = user.role === 'SALE';
  const products = db.getProducts();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedUoms, setSelectedUoms] = useState<Record<string, string>>({});

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
    (p.spec && p.spec.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  const handleAdd = (p: Product) => {
    if (!isSale) return;
    const qty = quantities[p.id] || 1;
    const uomCode = selectedUoms[p.id] || (p.uoms && p.uoms.length > 0 ? p.uoms[0].uom_code : 'UNIT');
    const uom = p.uoms?.find(u => u.uom_code === uomCode);
    const uomName = uom?.uom_name || 'Unit';
    const listPrice = uom?.list_price || p.list_price;

    const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
    const stockQty = db.getStockQty(warehouseId, p.id, uomCode);
    const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';
    const isBackorder = stockQty < qty;

    const cart = db.getCart(user.id, customer.id);
    const existingIdx = cart.findIndex(item => item.product_id === p.id && item.uom_code === uomCode);
    
    if (existingIdx >= 0) {
      cart[existingIdx].qty += qty;
      cart[existingIdx].stock_status_snapshot = stockStatus;
      cart[existingIdx].stock_qty_snapshot = stockQty;
      cart[existingIdx].backorder_flag = cart[existingIdx].qty > stockQty;
      cart[existingIdx].line_amount_snapshot = cart[existingIdx].qty * cart[existingIdx].net_price_snapshot;
    } else {
      cart.push({ 
        product_id: p.id, qty, uom_code: uomCode, uom_name: uomName,
        list_price_snapshot: listPrice, net_price_snapshot: listPrice,
        line_amount_snapshot: qty * listPrice, stock_status_snapshot: stockStatus,
        stock_qty_snapshot: stockQty, backorder_flag: isBackorder
      });
    }
    
    db.updateCart(user.id, customer.id, cart);
    alert(`Added ${qty} ${uomName} x ${p.name}`);
    setQuantities(prev => ({ ...prev, [p.id]: 1 }));
  };

  const handleRequestPrice = (p: Product) => {
    if (!isSale) return;
    db.addSpecialPriceRequest({
      id: `spr_${Date.now()}`, sale_id: user.id, customer_id: customer.id,
      product_id: p.id, status: 'Pending', requested_time: new Date().toISOString()
    });
    alert("Đã gửi xin giá");
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        <input value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm bg-white" placeholder="Tìm sản phẩm..." />
      </div>

      <div className="space-y-3">
        {filtered.map(p => {
           const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
           const currentUomCode = selectedUoms[p.id] || (p.uoms && p.uoms.length > 0 ? p.uoms[0].uom_code : 'UNIT');
           const currentUom = p.uoms?.find(u => u.uom_code === currentUomCode);
           const price = currentUom?.list_price || p.list_price;
           const stockQty = db.getStockQty(warehouseId, p.id, currentUomCode);
           const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';
           const stockColor = stockStatus === 'In' ? 'text-green-600' : stockStatus === 'Low' ? 'text-orange-600' : 'text-red-600';

           return (
            <div key={p.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-bold text-gray-800 text-sm">{text(p.name)}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 uppercase font-bold">{text(p.spec)}</p>
                  
                  {p.uoms && p.uoms.length > 0 && (
                    <div className="mt-2">
                      <select value={currentUomCode} onChange={e => setSelectedUoms({...selectedUoms, [p.id]: e.target.value})} className="text-[10px] border border-gray-200 rounded px-2 py-1 bg-gray-50 font-bold">
                        {p.uoms.map(u => <option key={u.uom_code} value={u.uom_code}>{u.uom_name}</option>)}
                      </select>
                    </div>
                  )}

                  <div className="flex gap-3 mt-2 items-center">
                    <p className="text-sm text-blue-600 font-bold">{formatCurrency(price)}</p>
                    <span className={`text-[9px] font-bold uppercase ${stockColor} bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100`}>
                      {stockStatus === 'In' ? `Còn hàng (${stockQty})` : stockStatus === 'Low' ? `Sắp hết (${stockQty})` : 'Hết hàng'}
                    </span>
                  </div>
                </div>
              </div>
              
              {isSale && (
                <div className="flex items-center gap-2 mt-3">
                  <input type="number" min="1" value={quantities[p.id] || 1} onChange={e => setQuantities({ ...quantities, [p.id]: parseInt(e.target.value) || 1 })} className="w-14 p-1.5 border border-gray-200 rounded text-center text-sm font-bold" />
                  {p.need_approval_price ? (
                    <button onClick={() => handleRequestPrice(p)} className="flex-1 py-1.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-xs font-bold uppercase">Xin Giá</button>
                  ) : (
                    <button onClick={() => handleAdd(p)} className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-1 shadow-sm">
                      <ShoppingCart size={14} /> {stockStatus === 'Out' ? 'Đặt trước' : 'Thêm'}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderTab({ user, customer }: { user: User, customer: Customer }) {
  const isSale = user.role === 'SALE';
  const [cart, setCart] = useState<CartItem[]>(db.getCart(user.id, customer.id));
  const products = db.getProducts();

  const refresh = () => setCart(db.getCart(user.id, customer.id));

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 1000);
    return () => clearInterval(interval);
  }, [user.id, customer.id]);

  const updateQty = (productId: string, uomCode: string, delta: number) => {
    if (!isSale) return;
    const newCart = [...cart];
    const idx = newCart.findIndex(c => c.product_id === productId && c.uom_code === uomCode);
    if (idx >= 0) {
      newCart[idx].qty += delta;
      if (newCart[idx].qty <= 0) newCart.splice(idx, 1);
      else {
        newCart[idx].line_amount_snapshot = newCart[idx].qty * newCart[idx].net_price_snapshot;
        const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
        newCart[idx].backorder_flag = newCart[idx].qty > db.getStockQty(warehouseId, productId, uomCode);
      }
      db.updateCart(user.id, customer.id, newCart);
      setCart(newCart);
    }
  };

  const handleSubmitOrder = () => {
    if (!isSale || cart.length === 0) return;
    const totalAmount = cart.reduce((sum, item) => sum + item.line_amount_snapshot, 0);
    const newOrder: OrderRequest = {
      id: `ORD${Date.now().toString().slice(-6)}`, sale_id: user.id, customer_id: customer.id,
      status: 'Created', total_amount: totalAmount, requested_time: new Date().toISOString(),
      lines: cart.map((item, idx) => ({
        id: `ol_${idx}`, request_id: '', product_id: item.product_id, qty: item.qty,
        uom_code: item.uom_code, uom_name: item.uom_name, unit_price_snapshot: item.net_price_snapshot,
        line_amount_snapshot: item.line_amount_snapshot
      }))
    };
    db.addOrder(newOrder);
    db.clearCart(user.id, customer.id);
    setCart([]);
    alert("Đã gửi yêu cầu lên đơn thành công!");
  };

  const totalCartValue = cart.reduce((sum, item) => sum + item.line_amount_snapshot, 0);

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <ShoppingCart size={18} className="text-blue-600" /> Giỏ hàng hiện tại
        </h3>
        {cart.length === 0 ? (
          <p className="text-center py-6 text-gray-400 text-xs italic">Giỏ hàng trống.</p>
        ) : (
          <div className="space-y-3">
            {cart.map((item, idx) => {
              const p = products.find(prod => prod.id === item.product_id);
              return (
                <div key={idx} className="flex justify-between items-start border-b border-gray-50 pb-2 last:border-0">
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-sm">{text(p?.name)}</p>
                    <p className="text-[10px] text-gray-500">{item.uom_name} x {formatCurrency(item.net_price_snapshot)}</p>
                    {item.backorder_flag && <span className="text-[9px] text-red-600 font-bold uppercase">Backorder</span>}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {isSale && (
                      <div className="flex items-center gap-2 bg-gray-50 rounded p-0.5 border border-gray-100">
                        <button onClick={() => updateQty(item.product_id, item.uom_code, -1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-400">-</button>
                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.product_id, item.uom_code, 1)} className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-blue-600">+</button>
                      </div>
                    )}
                    <span className="text-xs font-bold text-blue-600">{formatCurrency(item.line_amount_snapshot)}</span>
                  </div>
                </div>
              );
            })}
            <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs font-bold text-gray-500 uppercase">Tổng cộng</span>
              <span className="font-bold text-lg text-blue-700">{formatCurrency(totalCartValue)}</span>
            </div>
            {isSale && (
              <button onClick={handleSubmitOrder} className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 mt-2 uppercase text-sm">Gửi yêu cầu lên đơn</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function HistoryTab({ user, customer }: { user: User, customer: Customer }) {
    const visits = db.getVisitsByCustomer(user.id, customer.id).sort((a, b) => new Date(b.checkin_time).getTime() - new Date(a.checkin_time).getTime());
    const [expandedId, setExpandedId] = useState<string | null>(null);
    return (
        <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Lịch sử viếng thăm</h3>
            {visits.length === 0 && <p className="text-xs text-gray-400 italic py-4 text-center">Chưa có lịch sử.</p>}
            <div className="space-y-3">
                {visits.map(v => (
                    <div key={v.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div onClick={() => setExpandedId(expandedId === v.id ? null : v.id)} className="p-3 flex justify-between items-center cursor-pointer">
                            <div>
                                <p className="text-sm font-bold text-gray-800">{formatDateTimeVN(v.checkin_time)}</p>
                                <p className="text-[10px] text-gray-400 mt-0.5 uppercase font-bold">{text(v.visit_status_detail || v.status)}</p>
                            </div>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${v.meet_result === 'Meet' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {v.meet_result === 'Meet' ? 'Đã gặp' : 'Không gặp'}
                            </span>
                        </div>
                        {expandedId === v.id && (
                            <div className="px-3 pb-3 bg-gray-50 border-t border-gray-100 pt-2 space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    {v.checkin_photo_url && <img src={v.checkin_photo_url} className="w-full h-24 object-cover rounded border" />}
                                    {v.checkout_photo_url && <img src={v.checkout_photo_url} className="w-full h-24 object-cover rounded border" />}
                                </div>
                                {v.summary && <p className="text-xs text-gray-600 bg-white p-2 rounded border border-gray-100 italic">"{text(v.summary)}"</p>}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function PurchasesTab({ user, customer }: { user: User, customer: Customer }) {
    const orders = db.getOrdersByCustomer(user.id, customer.id).sort((a, b) => new Date(b.requested_time).getTime() - new Date(a.requested_time).getTime());
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const products = db.getProducts();
    return (
        <div className="space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Lịch sử đơn hàng</h3>
            {orders.length === 0 && <p className="text-xs text-gray-400 italic py-4 text-center">Chưa có đơn hàng.</p>}
            <div className="space-y-3">
                {orders.map(o => (
                    <div key={o.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div onClick={() => setExpandedId(expandedId === o.id ? null : o.id)} className="p-3 flex justify-between items-center cursor-pointer">
                            <div>
                                <p className="text-sm font-bold text-gray-800">#{o.id.slice(-6)}</p>
                                <p className="text-[10px] text-gray-400 font-bold">{formatDateVN(o.requested_time)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-blue-600">{formatCurrency(o.total_amount)}</p>
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${o.status === 'Approved' ? 'bg-green-100 text-green-700' : o.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {o.status}
                                </span>
                            </div>
                        </div>
                        {expandedId === o.id && (
                            <div className="px-3 pb-3 bg-gray-50 border-t border-gray-100 pt-2 space-y-2">
                                {o.lines?.map((line, idx) => {
                                    const p = products.find(prod => prod.id === line.product_id);
                                    return (
                                        <div key={idx} className="flex justify-between text-[11px] border-b border-gray-200 pb-1 last:border-0">
                                            <div className="flex-1">
                                                <p className="font-bold text-gray-700">{text(p?.name)}</p>
                                                <p className="text-gray-500">{line.qty} x {formatCurrency(line.unit_price_snapshot)}</p>
                                            </div>
                                            <p className="font-bold text-gray-800">{formatCurrency(line.line_amount_snapshot)}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

