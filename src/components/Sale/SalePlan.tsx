import React, { useState } from 'react';
import { User, Plan, PlanLine, Customer } from '../../types';
import { db } from '../../data';
import { Plus, ChevronRight, ArrowLeft, X, Search, Calendar as CalendarIcon, MapPin } from 'lucide-react';
import { text, nowVNString } from '../../utils';
import CustomerDetail from '../Shared/CustomerDetail';

type ViewState = 'LIST' | 'DETAIL' | 'CREATE' | 'CUSTOMER_DETAIL';

function CustomerInfoOnly({ user, customerId, onBack }: { user: User, customerId: string, onBack: () => void }) {
  const customer = db.customers.find(c => c.id === customerId);
  if (!customer) return null;

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">Thông tin khách hàng</h2>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-3">
        <div>
          <h3 className="font-bold text-lg text-gray-800">{text(customer.name)}</h3>
          <p className="text-sm text-gray-600 mt-1">{text(customer.address)}</p>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-md border border-blue-100">
            {text(customer.tier)}
          </span>
          <span className={`px-2 py-1 text-[10px] font-bold rounded-md border ${customer.transaction_status === 'Đang giao dịch' ? 'bg-green-50 text-green-700 border-green-100' :
              customer.transaction_status === 'Ngừng giao dịch' ? 'bg-red-50 text-red-700 border-red-100' :
                'bg-yellow-50 text-yellow-700 border-yellow-100'
            }`}>
            {text(customer.transaction_status)}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-100 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Số điện thoại</span>
            <span className="text-sm font-medium text-gray-800">{text(customer.phone)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Khu vực</span>
            <span className="text-sm font-medium text-gray-800">{text(customer.district)}, {text(customer.province)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Công nợ hiện tại</span>
            <span className="text-sm font-bold text-red-600">{customer.current_ar_debt ? customer.current_ar_debt.toLocaleString() + 'đ' : '0đ'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SalePlan({ user }: { user: User }) {
  const [view, setView] = useState<ViewState>('LIST');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const isSale = user.role === 'SALE';

  const handleOpenDetail = (planId: string) => {
    setSelectedPlanId(planId);
    setView('DETAIL');
  };

  const handleOpenCreate = () => {
    if (!isSale) return;
    setView('CREATE');
  };

  const handleOpenCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setView('CUSTOMER_DETAIL');
  };

  const handleBack = () => {
    if (view === 'CUSTOMER_DETAIL') {
      setView('DETAIL');
      setSelectedCustomerId(null);
    } else if (view === 'DETAIL' || view === 'CREATE') {
      setView('LIST');
      setSelectedPlanId(null);
    }
  };

  if (view === 'CUSTOMER_DETAIL' && selectedCustomerId) {
    return <CustomerInfoOnly user={user} customerId={selectedCustomerId} onBack={handleBack} />;
  }

  if (view === 'CREATE') {
    return <CreatePlan user={user} onBack={handleBack} onCreated={() => setView('LIST')} />;
  }

  if (view === 'DETAIL' && selectedPlanId) {
    return <PlanDetail user={user} planId={selectedPlanId} onBack={handleBack} onOpenCustomer={handleOpenCustomer} />;
  }

  return <PlanList user={user} onOpenDetail={handleOpenDetail} onOpenCreate={handleOpenCreate} />;
}

function PlanList({ user, onOpenDetail, onOpenCreate }: { user: User, onOpenDetail: (id: string) => void, onOpenCreate: () => void }) {
  const isSale = user.role === 'SALE';
  const plans = isSale ? db.getPlansBySale(user.id) : [];

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xl font-bold text-gray-800">Kế hoạch</h2>
        {isSale && (
          <button
            onClick={onOpenCreate}
            className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-sm hover:bg-blue-700"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">
          Chưa có kế hoạch nào.
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map(plan => {
            const lines = db.getPlanLines(plan.id);
            const dateStr = plan.plan_date.split('-').reverse().join('/'); // YYYY-MM-DD -> DD/MM/YYYY
            return (
              <div
                key={plan.id}
                onClick={() => onOpenDetail(plan.id)}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center cursor-pointer hover:bg-gray-50"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-800 text-sm">{dateStr} - {text(plan.district)}</h3>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${plan.status === 'Đã duyệt' ? 'bg-green-50 text-green-700 border-green-100' :
                        'bg-orange-50 text-orange-700 border-orange-100'
                      }`}>
                      {plan.status || 'Chưa duyệt'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 space-y-0.5">
                    <p>Số KH: {lines.length}</p>
                    {plan.note && <p>Ghi chú: {text(plan.note)}</p>}
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PlanDetail({ user, planId, onBack, onOpenCustomer }: { user: User, planId: string, onBack: () => void, onOpenCustomer: (id: string) => void }) {
  const isSale = user.role === 'SALE';
  const plan = db.visitPlans.find(p => p.id === planId);
  const initialLines = db.getPlanLines(planId);
  const [lines, setLines] = useState<PlanLine[]>(initialLines);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  if (!plan) return null;

  const dateStr = plan.plan_date.split('-').reverse().join('/');
  const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
  const isPastPlan = plan.plan_date < todayStr;
  const canEdit = isSale && !isPastPlan;

  const handleRemove = (lineId: string) => {
    if (!isEditMode) return;
    if (window.confirm('Bạn có chắc muốn xóa khách hàng này khỏi kế hoạch?')) {
      setLines(lines.filter(l => l.id !== lineId));
    }
  };

  const handleSave = () => {
    // Sync with db
    // Remove lines that are no longer in state
    const currentLineIds = lines.map(l => l.id);
    initialLines.forEach(l => {
      if (!currentLineIds.includes(l.id)) {
        db.removePlanLine(l.id);
      }
    });
    // Add new lines
    const newLines = lines.filter(l => !initialLines.find(il => il.id === l.id));
    if (newLines.length > 0) {
      db.planLines.push(...newLines);
    }
    setIsEditMode(false);
  };

  const handleCancel = () => {
    setLines(initialLines);
    setIsEditMode(false);
    setSearchQuery('');
    setSelectedCustomer(null);
  };

  const saleCustomers = db.customers.filter(c => c.owner_sale_id === user.id && c.care_status === 'Active');
  const searchResults = searchQuery.trim() && isEditMode && !selectedCustomer
    ? saleCustomers.filter(c =>
      c.district === plan.district &&
      !lines.find(l => l.customer_id === c.id) &&
      (c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone?.includes(searchQuery) ||
        c.address.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    : [];

  const handleAddCustomer = () => {
    if (selectedCustomer) {
      const newLine: PlanLine = {
        id: `pll-${Date.now()}`,
        plan_id: plan.id,
        customer_id: selectedCustomer.id,
        customer_name_snapshot: selectedCustomer.name,
        customer_address_snapshot: selectedCustomer.address,
        created_at_server: nowVNString()
      };
      setLines([...lines, newLine]);
      setSelectedCustomer(null);
      setSearchQuery('');
    }
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-lg font-bold text-gray-800">{dateStr} - {text(plan.district)}</h2>
        </div>
        {canEdit && !isEditMode && (
          <button onClick={() => setIsEditMode(true)} className="text-blue-600 font-medium text-sm px-2 py-1 bg-blue-50 rounded-md">
            Chỉnh sửa
          </button>
        )}
      </div>

      {isPastPlan && (
        <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded-lg border border-yellow-100">
          Không thể sửa kế hoạch ngày trước.
        </div>
      )}

      {lines.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">
          Chưa có khách hàng trong kế hoạch.
        </div>
      ) : (
        <div className="space-y-3">
          {lines.map(line => {
            const customer = db.customers.find(c => c.id === line.customer_id);
            return (
              <div key={line.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                <div className="flex-1 cursor-pointer" onClick={() => !isEditMode && onOpenCustomer(line.customer_id)}>
                  <p className="font-bold text-gray-800 text-sm">{text(line.customer_name_snapshot)}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{text(line.customer_address_snapshot)}</p>
                  {customer?.phone && <p className="text-[10px] text-gray-500 mt-0.5">{text(customer.phone)}</p>}
                </div>
                {isEditMode && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRemove(line.id); }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full ml-2"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isEditMode && (
        <div className="mt-6 space-y-4 border-t border-gray-200 pt-4">
          <h3 className="font-bold text-gray-800 text-sm">Thêm khách hàng</h3>
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Tìm KH tại ${text(plan.district)}...`}
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setSelectedCustomer(null);
                  }}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleAddCustomer}
                disabled={!selectedCustomer}
                className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Thêm
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="mt-2 border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm max-h-48 overflow-y-auto absolute z-10 w-full left-0 top-full">
                {searchResults.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setSelectedCustomer(c); setSearchQuery(c.name); }}
                    className="p-2 border-b border-gray-100 last:border-0 hover:bg-blue-50 cursor-pointer flex justify-between items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-gray-800">{text(c.name)}</p>
                      <p className="text-[10px] text-gray-500">{text(c.address)}</p>
                    </div>
                    <Plus size={16} className="text-blue-600" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleCancel}
              className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-sm"
            >
              Lưu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CreatePlan({ user, onBack, onCreated }: { user: User, onBack: () => void, onCreated: () => void }) {
  const [planDate, setPlanDate] = useState('');
  const [district, setDistrict] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedCustomers, setSelectedCustomers] = useState<Customer[]>([]);

  // Get distinct districts for active customers owned by sale
  const saleCustomers = db.customers.filter(c => c.owner_sale_id === user.id && c.care_status === 'Active');
  const districts = Array.from(new Set(saleCustomers.map(c => c.district))).filter(Boolean).sort();

  const searchResults = searchQuery.trim() && district && !selectedCustomer
    ? saleCustomers.filter(c =>
      c.district === district &&
      !selectedCustomers.find(sc => sc.id === c.id) &&
      (c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone?.includes(searchQuery) ||
        c.address.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    : [];

  const handleSelectSearchResult = (c: Customer) => {
    setSelectedCustomer(c);
    setSearchQuery(c.name);
  };

  const handleAddCustomer = () => {
    if (selectedCustomer) {
      setSelectedCustomers([...selectedCustomers, selectedCustomer]);
      setSelectedCustomer(null);
      setSearchQuery('');
    }
  };

  const handleRemoveSelected = (id: string) => {
    setSelectedCustomers(selectedCustomers.filter(c => c.id !== id));
  };

  const handleSave = () => {
    if (!planDate) return alert('Vui lòng chọn ngày');
    if (!district) return alert('Vui lòng chọn quận/huyện');
    if (selectedCustomers.length === 0) return alert('Vui lòng chọn ít nhất 1 khách hàng');

    const newPlan: Plan = {
      id: `pl-${Date.now()}`,
      sale_id: user.id,
      plan_date: planDate,
      district: district,
      status: 'Chưa duyệt',
      created_at_server: nowVNString()
    };

    const newLines: PlanLine[] = selectedCustomers.map((c, idx) => ({
      id: `pll-${Date.now()}-${idx}`,
      plan_id: newPlan.id,
      customer_id: c.id,
      customer_name_snapshot: c.name,
      customer_address_snapshot: c.address,
      created_at_server: nowVNString()
    }));

    db.addPlan(newPlan, newLines);
    onCreated();
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">Tạo kế hoạch mới</h2>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Ngày/Tháng/Năm <span className="text-red-500">*</span></label>
          <div className="relative">
            <CalendarIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={planDate}
              onChange={e => setPlanDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Quận/Huyện <span className="text-red-500">*</span></label>
          <div className="relative">
            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={district}
              onChange={e => {
                setDistrict(e.target.value);
                setSelectedCustomers([]); // clear selected when changing district
                setSearchQuery('');
              }}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 bg-white"
            >
              <option value="">-- Chọn Quận/Huyện --</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="relative">
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Thêm khách hàng</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm khách hàng trong quận/huyện..."
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setSelectedCustomer(null);
                }}
                disabled={!district}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>
            <button
              onClick={handleAddCustomer}
              disabled={!selectedCustomer}
              className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Thêm
            </button>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mt-2 border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm max-h-48 overflow-y-auto absolute z-10 w-full left-0 top-full">
              {searchResults.map(c => (
                <div
                  key={c.id}
                  onClick={() => handleSelectSearchResult(c)}
                  className="p-2 border-b border-gray-100 last:border-0 hover:bg-blue-50 cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-gray-800">{text(c.name)}</p>
                    <p className="text-[10px] text-gray-500">{text(c.address)}</p>
                    {c.phone && <p className="text-[10px] text-gray-500">{text(c.phone)}</p>}
                  </div>
                  <Plus size={16} className="text-blue-600" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Customers */}
      {selectedCustomers.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase">Khách hàng đã chọn ({selectedCustomers.length})</h3>
          {selectedCustomers.map(c => (
            <div key={c.id} className="bg-white p-3 rounded-xl shadow-sm border border-blue-100 flex justify-between items-center">
              <div>
                <p className="font-bold text-gray-800 text-sm">{text(c.name)}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{text(c.address)}</p>
              </div>
              <button
                onClick={() => handleRemoveSelected(c.id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200"
        >
          Hủy
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-sm"
        >
          Tạo kế hoạch
        </button>
      </div>
    </div>
  );
}
