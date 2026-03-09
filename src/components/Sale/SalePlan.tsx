import React, { useState } from 'react';
import { User, Plan, PlanLine, Customer } from '../../types';
import { db } from '../../data';
import { Plus, ChevronRight, ArrowLeft, X, Search, Calendar as CalendarIcon, MapPin, MessageCircle } from 'lucide-react';
import { text, nowVNString, todayVNDate, formatCurrency, formatDateVN } from '../../utils';
import { useI18n } from '../../i18nContext';
import { getPlanStatusKind, translatePlanStatus, translateTransactionStatus } from '../../i18n';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import { canCreatePlan, canEditPlan, canSubmitPlan } from '../../services/permissions';
import { getVisibleCustomers } from '../../services/selectors';
import { AppCard, EmptyState, PageSection, StatusBadge } from '../../shared/components';

type ViewState = 'LIST' | 'DETAIL' | 'CREATE' | 'CUSTOMER_DETAIL';

function toTelHref(phone?: string): string {
  if (!phone) return '';
  const cleaned = String(phone).replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

function toZaloHref(phone?: string): string {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  return digits ? `https://zalo.me/${digits}` : '';
}

function getPlanStatusClass(statusKind: ReturnType<typeof getPlanStatusKind>): string {
  if (statusKind === 'approved') return 'bg-green-50 text-green-700 border-green-100';
  if (statusKind === 'submitted') return 'bg-yellow-50 text-yellow-700 border-yellow-100';
  if (statusKind === 'rejected') return 'bg-red-50 text-red-700 border-red-100';
  return 'bg-blue-50 text-blue-700 border-blue-100';
}

function PlanCreateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 bg-[#3492ab] text-white rounded-full flex items-center justify-center shadow-sm hover:bg-[#267185]"
    >
      <Plus size={20} />
    </button>
  );
}

function PlanListItem({
  plan,
  customerCount,
  statusLabel,
  statusKind,
  noteLabel,
  customerCountLabel,
  onClick,
}: {
  plan: Plan;
  customerCount: number;
  statusLabel: string;
  statusKind: ReturnType<typeof getPlanStatusKind>;
  noteLabel: string;
  customerCountLabel: string;
  onClick: () => void;
}) {
  return (
    <AppCard className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50" >
      <div onClick={onClick} className="flex justify-between items-center w-full">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-800 text-sm">{formatDateVN(plan.plan_date)} - {text(plan.district)}</h3>
            <StatusBadge label={statusLabel} className={getPlanStatusClass(statusKind)} />
          </div>
          <div className="text-xs text-gray-500 mt-1 space-y-0.5">
            <p>{customerCountLabel}: {customerCount}</p>
            {plan.note && <p>{noteLabel}: {text(plan.note)}</p>}
          </div>
        </div>
        <ChevronRight size={18} className="text-gray-400" />
      </div>
    </AppCard>
  );
}

function CustomerInfoOnly({ user, customerId, onBack }: { user: User, customerId: string, onBack: () => void }) {
  const { t, lang } = useI18n();
  const customer = db.customers.find(c => c.id === customerId);
  if (!customer) return null;

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-bold text-gray-800">{t('customer.details')}</h2>
      </div>

      <AppCard className="p-4 space-y-3">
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
            {translateTransactionStatus(lang, customer.transaction_status)}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-100 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">{t('customer.phone')}</span>
            <span className="inline-flex items-center gap-2">
              <a href={toTelHref(customer.phone)} className="text-sm font-medium text-blue-600 underline">
                {text(customer.phone)}
              </a>
              <a
                href={toZaloHref(customer.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 text-xs"
              >
                <MessageCircle size={12} />
                Zalo
              </a>
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">{t('customer.district')}</span>
            <span className="text-sm font-medium text-gray-800">{text(customer.district)}, {text(customer.province)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">{t('customer.debt')}</span>
            <span className="text-sm font-bold text-red-600">{formatCurrency(customer.current_ar_debt || 0)}</span>
          </div>
        </div>
      </AppCard>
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
    if (!canCreatePlan(user)) return;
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
  const { t, lang } = useI18n();
  const isSale = user.role === 'SALE';
  const plans = isSale ? db.getPlansBySale(user.id) : [];

  return (
    <div className="pb-20">
      <PageSection title={t('nav.plan')} action={isSale ? <PlanCreateButton onClick={onOpenCreate} /> : null}>
        {plans.length === 0 ? (
          <EmptyState message={t('plan.noPlans')} />
        ) : (
        <div className="space-y-3">
          {plans.map(plan => {
            const lines = db.getPlanLines(plan.id);
            const statusKind = getPlanStatusKind(plan.status);
            return (
              <PlanListItem
                key={plan.id}
                plan={plan}
                customerCount={lines.length}
                statusLabel={translatePlanStatus(lang, plan.status)}
                statusKind={statusKind}
                noteLabel={t('plan.note')}
                customerCountLabel={t('plan.customerCount')}
                onClick={() => onOpenDetail(plan.id)}
              />
            );
          })}
        </div>
        )}
      </PageSection>
    </div>
  );
}

function PlanDetail({ user, planId, onBack, onOpenCustomer }: { user: User, planId: string, onBack: () => void, onOpenCustomer: (id: string) => void }) {
  const { t } = useI18n();
  const isSale = user.role === 'SALE';
  const plan = db.visitPlans.find(p => p.id === planId);
  const initialLines = db.getPlanLines(planId);
  const [lines, setLines] = useState<PlanLine[]>(initialLines);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  if (!plan) return null;

  const dateStr = formatDateVN(plan.plan_date);
  const todayStr = todayVNDate();
  const isPastPlan = plan.plan_date < todayStr;
  const isEditable = canEditPlan(user, plan, todayStr);
  const canEdit = isEditable;
  const handleRemove = (lineId: string) => {
    if (!isEditMode) return;
    if (window.confirm(t('common.confirm'))) {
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
      db.save();
    }
    setIsEditMode(false);
  };

  const handleCancel = () => {
    setLines(initialLines);
    setIsEditMode(false);
    setSearchQuery('');
    setSelectedCustomer(null);
  };

  const saleCustomers = getVisibleCustomers(db.customers, user);
  const searchResults = debouncedSearchQuery.trim() && isEditMode && !selectedCustomer
    ? saleCustomers.filter(c =>
      c.district === plan.district &&
      !lines.find(l => l.customer_id === c.id) &&
      (c.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        c.phone?.includes(debouncedSearchQuery) ||
        c.address.toLowerCase().includes(debouncedSearchQuery.toLowerCase()))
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
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!canSubmitPlan(user, plan, todayStr)) return;
                const idx = db.visitPlans.findIndex(p => p.id === plan.id);
                if (idx >= 0) {
                  db.visitPlans[idx].status = 'Submitted';
                  db.save();
                  onBack();
                }
              }}
              className="text-blue-600 font-bold text-xs px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100"
            >
              {t('plan.submit')}
            </button>
            <button onClick={() => setIsEditMode(true)} className="text-gray-600 font-medium text-xs px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
              {t('common.edit')}
            </button>
          </div>
        )}
      </div>

      {isPastPlan && (
        <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded-lg border border-yellow-100">
          {t('plan.cannotEditPast')}
        </div>
      )}

      {lines.length === 0 ? (
        <div className="text-center py-10 text-gray-400 text-sm">
          {t('plan.noCustomersInPlan')}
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
          <h3 className="font-bold text-gray-800 text-sm">{t('plan.addCustomer')}</h3>
          <div className="relative">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder={`${t('plan.searchCustomer')} (${text(plan.district)})`}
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
                {t('plan.addCustomer')}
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
                    <Plus size={16} className="text-[#3492ab]" />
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
              {t('common.cancel')}
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-sm"
            >
              {t('common.save')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CreatePlan({ user, onBack, onCreated }: { user: User, onBack: () => void, onCreated: () => void }) {
  const { t } = useI18n();
  const [planDate, setPlanDate] = useState('');
  const [district, setDistrict] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedCustomers, setSelectedCustomers] = useState<Customer[]>([]);

  // Get distinct districts for active customers owned by sale
  const saleCustomers = getVisibleCustomers(db.customers, user);
  const districts = Array.from(new Set(saleCustomers.map(c => c.district))).filter(Boolean).sort();

  const searchResults = debouncedSearchQuery.trim() && district && !selectedCustomer
    ? saleCustomers.filter(c =>
      c.district === district &&
      !selectedCustomers.find(sc => sc.id === c.id) &&
      (c.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        c.phone?.includes(debouncedSearchQuery) ||
        c.address.toLowerCase().includes(debouncedSearchQuery.toLowerCase()))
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
    if (!planDate) return alert(t('validation.selectDate'));
    if (!district) return alert(t('validation.selectDistrict'));
    if (selectedCustomers.length === 0) return alert(t('validation.selectCustomers'));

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
        <h2 className="text-lg font-bold text-gray-800">{t('plan.createNew')}</h2>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('plan.date')} <span className="text-red-500">*</span></label>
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
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('plan.district')} <span className="text-red-500">*</span></label>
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
              <option value="">{`-- ${t('plan.district')} --`}</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="relative">
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t('plan.addCustomer')}</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('plan.searchCustomer')}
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
              {t('plan.addCustomer')}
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
                  <Plus size={16} className="text-[#3492ab]" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Customers */}
      {selectedCustomers.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-gray-700 uppercase">{t('plan.selectedCustomers')} ({selectedCustomers.length})</h3>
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
          {t('common.cancel')}
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-sm"
        >
          {t('plan.createPlan')}
        </button>
      </div>
    </div>
  );
}

