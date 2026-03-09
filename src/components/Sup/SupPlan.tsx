import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { formatDateVN, text, todayVNDate } from '../../utils';
import { useI18n } from '../../i18nContext';
import { AppCard, EmptyState } from '../../shared/components';
import {
  Calendar,
  AlertCircle,
  ChevronRight,
  Plus,
  ArrowLeft,
  MapPin,
  Check,
  Info,
} from 'lucide-react';

type View = 'LIST' | 'CREATE' | 'DETAIL';

interface SupPlanItem {
  id: string;
  date: string;
  province: string;
  sale_ids: string[];
  note: string;
}

function withCount(template: string, count: number): string {
  return template.replace('{count}', String(count));
}

export default function SupPlan({ user }: { user: User }) {
  const { t } = useI18n();
  const [view, setView] = useState<View>('LIST');
  const [filterDate, setFilterDate] = useState(todayVNDate());
  const [filterProvince, setFilterProvince] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const supPlans = (db as any).getSupPlans();

  const filteredPlans = useMemo(() => {
    return supPlans.filter((p: SupPlanItem) => {
      const matchDate = !filterDate || p.date === filterDate;
      const matchProvince = !filterProvince || p.province === filterProvince;
      return matchDate && matchProvince;
    });
  }, [supPlans, filterDate, filterProvince]);

  const selectedPlan = useMemo(() => {
    return supPlans.find((p: SupPlanItem) => p.id === selectedPlanId);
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
        <h2 className="text-xl font-bold text-gray-800">{t('supPlan.title')}</h2>
        <button
          onClick={() => setView('CREATE')}
          className="p-2 bg-[#3492ab] text-white rounded-full shadow-lg shadow-[#3492ab]/20 active:scale-90 transition-transform hover:bg-[#267185]"
        >
          <Plus size={20} />
        </button>
      </div>

      <AppCard className="p-4 rounded-2xl grid grid-cols-2 gap-3">
        <div className="relative">
          <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none"
          />
        </div>
        <div className="relative">
          <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={filterProvince}
            onChange={(e) => setFilterProvince(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none font-medium"
          >
            <option value="">{t('supPlan.allProvince')}</option>
            {user.provinces.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </AppCard>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">{t('supPlan.createdPlans')}</h3>
        {filteredPlans.length === 0 ? (
          <AppCard className="text-center py-12 rounded-3xl border-dashed border-gray-200">
            <Info size={32} className="mx-auto text-gray-300 mb-2" />
            <EmptyState message={t('supPlan.noPlans')} className="py-0 text-xs italic" />
          </AppCard>
        ) : (
          filteredPlans.map((plan: SupPlanItem) => (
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
                  <p className="font-bold text-gray-800 text-sm">{formatDateVN(plan.date)} - {plan.province}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">
                    {withCount(t('supPlan.salesCount'), plan.sale_ids.length)}
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          ))
        )}
      </div>

      <AppCard className="p-4 rounded-2xl border-orange-100 bg-orange-50/30">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle size={16} className="text-orange-500" />
          <h3 className="font-bold text-gray-700 text-xs uppercase">{t('supPlan.warningTitle')}</h3>
        </div>
        <p className="text-[10px] text-gray-500 font-medium leading-relaxed italic">{t('supPlan.warningDesc')}</p>
      </AppCard>
    </div>
  );
}

function CreatePlanForm({ user, onBack, onSave }: { user: User; onBack: () => void; onSave: (p: SupPlanItem) => void }) {
  const { t } = useI18n();
  const [date, setDate] = useState(todayVNDate());
  const [province, setProvince] = useState(user.provinces[0] || '');
  const [selectedSales, setSelectedSales] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const availableSales = useMemo(() => {
    return db.users.filter((u) => u.role === 'SALE' && u.provinces.includes(province));
  }, [province]);

  const toggleSale = (id: string) => {
    setSelectedSales((prev) => (prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]));
  };

  const handleSave = () => {
    if (selectedSales.length === 0) return;
    onSave({
      id: Date.now().toString(),
      date,
      province,
      sale_ids: selectedSales,
      note,
    });
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800">{t('supPlan.createTitle')}</h2>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t('supPlan.dateLabel')}</label>
          <div className="relative mt-1">
            <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-purple-200 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t('supPlan.provinceLabel')}</label>
          <div className="relative mt-1">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
            >
              {user.provinces.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t('supPlan.selectSales')}</label>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-full mt-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold flex items-center justify-between focus:ring-2 focus:ring-purple-200 outline-none"
          >
            <span className={selectedSales.length > 0 ? 'text-gray-800' : 'text-gray-400'}>
              {selectedSales.length > 0 ? withCount(t('supPlan.selectedSales'), selectedSales.length) : t('supPlan.chooseSales')}
            </span>
            <ChevronRight size={18} className={`text-gray-400 transition-transform ${showDropdown ? 'rotate-90' : ''}`} />
          </button>

          {showDropdown && (
            <div className="absolute z-10 w-full mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 space-y-1 max-h-60 overflow-y-auto">
              {availableSales.map((s) => (
                <div
                  key={s.id}
                  onClick={() => toggleSale(s.id)}
                  className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${selectedSales.includes(s.id) ? 'bg-purple-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${selectedSales.includes(s.id) ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-500'}`}>
                      {s.name.charAt(0)}
                    </div>
                    <p className={`text-xs font-bold ${selectedSales.includes(s.id) ? 'text-purple-700' : 'text-gray-700'}`}>{text(s.name)}</p>
                  </div>
                  {selectedSales.includes(s.id) && <Check size={14} className="text-purple-600" />}
                </div>
              ))}
              {availableSales.length === 0 && (
                <p className="text-center py-4 text-xs text-gray-400 italic">{t('supPlan.noSalesInArea')}</p>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{t('supPlan.noteLabel')}</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('supPlan.notePlaceholder')}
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
          {t('supPlan.savePlan')}
        </button>
      </div>
    </div>
  );
}

function PlanDetail({ plan, onBack, onUpdate }: { plan: SupPlanItem; onBack: () => void; onUpdate: (p: SupPlanItem) => void }) {
  const { t } = useI18n();
  const [note, setNote] = useState(plan.note);
  const isPast = plan.date < todayVNDate();

  const sales = useMemo(() => {
    return db.getUsers().filter((u) => plan.sale_ids.includes(u.id));
  }, [plan.sale_ids]);

  const customers = useMemo(() => {
    const allLines: any[] = [];
    plan.sale_ids.forEach((sid) => {
      const salePlan = db.visitPlans.find((vp) => vp.sale_id === sid && vp.plan_date === plan.date);
      if (salePlan) {
        allLines.push(
          ...db.getPlanLines(salePlan.id).map((line) => ({
            ...line,
            saleName: db.getUsers().find((u) => u.id === sid)?.name,
          }))
        );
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
          <h2 className="text-lg font-bold text-gray-800">{t('supPlan.detailTitle')}</h2>
          <p className="text-xs text-gray-500 font-medium">{t('supPlan.datePrefix')}: {formatDateVN(plan.date)}</p>
        </div>
      </div>

      {isPast && (
        <div className="bg-gray-100 p-3 rounded-xl border border-gray-200 flex items-center gap-2">
          <AlertCircle size={16} className="text-gray-500" />
          <p className="text-[10px] text-gray-500 font-bold uppercase italic">{t('supPlan.pastWarning')}</p>
        </div>
      )}

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <div>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t('supPlan.coSupervisors')}</h3>
          <div className="flex flex-wrap gap-2">
            {sales.map((s) => (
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
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t('supPlan.supervisionNote')}</h3>
          {isPast ? (
            <p className="p-4 bg-gray-50 rounded-2xl text-sm italic text-gray-500 border border-gray-100">
              {plan.note || t('supPlan.noNote')}
            </p>
          ) : (
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-purple-200 outline-none"
              rows={3}
            />
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">{t('supPlan.mergedRoute')}</h3>
        {customers.length === 0 ? (
          <p className="text-center py-6 text-xs text-gray-400 italic">{t('supPlan.noCustomers')}</p>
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
                    <p className="text-[9px] font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full uppercase">{text(c.saleName)}</p>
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
            {t('supPlan.saveChanges')}
          </button>
        </div>
      )}
    </div>
  );
}
