import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { formatDateVN, text, todayVNDate } from '../../utils';
import { ArrowLeft, MapPin, Users, Calendar, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { useI18n } from '../../i18nContext';

export default function SupMonitor({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [date, setDate] = useState(todayVNDate());
  const [province, setProvince] = useState('');
  const [saleId, setSaleId] = useState('');
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

  const sales = useMemo(() => {
    return db.getSalesBySup(user.id).filter((sale) => {
      const matchesProvince = !province || sale.provinces.includes(province);
      const matchesSale = !saleId || sale.id === saleId;
      return matchesProvince && matchesSale;
    });
  }, [user.id, province, saleId]);

  if (selectedSaleId) {
    const sale = db.getUsers().find((u) => u.id === selectedSaleId);
    if (sale) return <SaleDetail sale={sale} date={date} onBack={() => setSelectedSaleId(null)} />;
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('monitor.title')}</h2>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none"
            />
          </div>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
            >
              <option value="">{t('monitor.allProvince')}</option>
              {user.provinces.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="relative">
          <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={saleId}
            onChange={(e) => setSaleId(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
          >
            <option value="">{t('monitor.allStaff')}</option>
            {db.getSalesBySup(user.id).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">{t('monitor.results')}</h3>
        {sales.length === 0 ? (
          <p className="text-center py-8 text-gray-400 text-sm italic">{t('monitor.noMatch')}</p>
        ) : (
          sales.map((s) => {
            const plan = db.visitPlans.find((p) => p.sale_id === s.id && p.plan_date === date);
            const lines = plan ? db.getPlanLines(plan.id) : [];
            const completedCount = lines.filter((line) => {
              const visit = db.visits.find((v) => v.sale_id === s.id && v.customer_id === line.customer_id && v.checkin_time.startsWith(date));
              return visit?.status === 'Completed';
            }).length;

            return (
              <div
                key={s.id}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all"
                onClick={() => setSelectedSaleId(s.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center font-bold">
                    {s.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{text(s.name)}</p>
                    <p className="text-[10px] text-gray-400 font-medium">{s.provinces.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-700">{completedCount}/{lines.length}</p>
                    <p className="text-[10px] text-gray-400 uppercase font-black">{t('today.title')}</p>
                  </div>
                  <ChevronRight size={18} className="text-gray-300" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SaleDetail({ sale, date, onBack }: { sale: any; date: string; onBack: () => void }) {
  const { t } = useI18n();
  const plan = db.visitPlans.find((p) => p.sale_id === sale.id && p.plan_date === date);
  const lines = plan ? db.getPlanLines(plan.id) : [];

  const visitedCount = lines.filter((line) => {
    const visit = db.visits.find((v) => v.sale_id === sale.id && v.customer_id === line.customer_id && v.checkin_time.startsWith(date));
    return visit?.status === 'Completed';
  }).length;

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-gray-800">{t('monitor.route')}: {text(sale.name)}</h2>
          <p className="text-xs text-gray-500">{t('monitor.date')}: {formatDateVN(date)}</p>
        </div>
      </div>

      {!plan ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <p className="text-gray-400 italic text-sm">{t('monitor.noPlan')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold text-purple-700 uppercase tracking-widest">{t('monitor.area')}</p>
              <p className="text-lg font-black text-purple-900">{text(plan.district)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-purple-700 uppercase tracking-widest">{t('monitor.progress')}</p>
              <p className="text-lg font-black text-purple-900">{visitedCount} / {lines.length}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">{t('monitor.customerList')}</h3>
            {lines.map((line) => {
              const visit = db.visits.find((v) => v.sale_id === sale.id && v.customer_id === line.customer_id && v.checkin_time.startsWith(date));
              const isVisited = visit?.status === 'Completed';
              return (
                <div key={line.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{text(line.customer_name_snapshot)}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{text(line.customer_address_snapshot)}</p>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${isVisited ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                    {isVisited ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span className="text-[10px] font-black uppercase tracking-tighter">
                      {isVisited ? t('today.visited') : t('today.pending')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
