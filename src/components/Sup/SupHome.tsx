import React, { useMemo, useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { formatCurrency, getStartOfMonth, text, todayVNDate } from '../../utils';
import { useI18n } from '../../i18nContext';
import { Filter, ShoppingBag, Users, ClipboardList, UserCheck, ChevronDown, Calendar } from 'lucide-react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  aggregateRevenueByDay,
  aggregateRevenueByProvince,
  aggregateRevenueBySale,
  buildRevenueFacts,
  calculateSupKpis,
  filterRevenueFacts,
  getSupScopeSales,
} from '../../services/analytics';

export default function SupHome({ user }: { user: User }) {
  const { t } = useI18n();
  const today = todayVNDate();
  const firstDayOfMonth = getStartOfMonth();
  const allLabel = t('common.all');
  const allValue = 'ALL';
  const palette = ['#3492ab', '#60a5fa', '#10b981', '#f59e0b', '#f97316', '#a855f7', '#ef4444'];

  const [draftFrom, setDraftFrom] = useState(firstDayOfMonth);
  const [draftTo, setDraftTo] = useState(today);
  const [draftProvince, setDraftProvince] = useState(allValue);
  const [draftSaleId, setDraftSaleId] = useState(allValue);

  const [appliedFrom, setAppliedFrom] = useState(firstDayOfMonth);
  const [appliedTo, setAppliedTo] = useState(today);
  const [appliedProvince, setAppliedProvince] = useState(allValue);
  const [appliedSaleId, setAppliedSaleId] = useState(allValue);

  const salesInScope = useMemo(() => getSupScopeSales(user, db.getUsers()), [user]);
  const managedSaleIds = useMemo(() => salesInScope.map((sale) => sale.id), [salesInScope]);

  const facts = useMemo(
    () =>
      buildRevenueFacts({
        orders: db.orders,
        visits: db.visits,
        requests: db.specialPriceRequests,
        customers: db.customers,
        users: db.getUsers(),
      }),
    [db.orders.length, db.visits.length, db.specialPriceRequests.length, db.customers.length, db.getUsers().length],
  );

  const filteredFacts = useMemo(
    () =>
      filterRevenueFacts(facts, user, {
        from: appliedFrom,
        to: appliedTo,
        province: appliedProvince,
        saleId: appliedSaleId,
        managedSaleIds,
      }),
    [facts, user, appliedFrom, appliedTo, appliedProvince, appliedSaleId, managedSaleIds],
  );

  const kpis = useMemo(() => calculateSupKpis(filteredFacts), [filteredFacts]);
  const revenueByDay = useMemo(() => aggregateRevenueByDay(filteredFacts), [filteredFacts]);
  const revenueBySale = useMemo(() => aggregateRevenueBySale(filteredFacts), [filteredFacts]);
  const revenueByProvince = useMemo(() => aggregateRevenueByProvince(filteredFacts), [filteredFacts]);

  const dayChartData = useMemo(
    () => revenueByDay.labels.map((label, index) => ({ label, value: revenueByDay.values[index] || 0 })),
    [revenueByDay],
  );
  const saleChartData = useMemo(
    () => revenueBySale.labels.map((label, index) => ({ label, value: revenueBySale.values[index] || 0 })),
    [revenueBySale],
  );
  const provinceChartData = useMemo(
    () => revenueByProvince.labels.map((label, index) => ({ label, value: revenueByProvince.values[index] || 0 })),
    [revenueByProvince],
  );

  const handleApplyFilters = () => {
    const normalizedFrom = draftFrom <= draftTo ? draftFrom : draftTo;
    const normalizedTo = draftFrom <= draftTo ? draftTo : draftFrom;
    setAppliedFrom(normalizedFrom);
    setAppliedTo(normalizedTo);
    setDraftFrom(normalizedFrom);
    setDraftTo(normalizedTo);
    setAppliedProvince(draftProvince);
    setAppliedSaleId(draftSaleId);
  };

  return (
    <div className="space-y-4 pb-[76px] bg-gray-50 min-h-screen overflow-x-hidden">
      <div className="grid grid-cols-2 gap-3 mx-1">
        <MetricCard
          icon={<ShoppingBag size={18} />}
          label="Total Revenue"
          value={formatCurrency(kpis.totalRevenue)}
          iconBg="bg-blue-50"
          iconColor="text-blue-500"
        />
        <MetricCard
          icon={<UserCheck size={18} />}
          label="Visits Completed"
          value={kpis.totalVisitsCompleted}
          iconBg="bg-green-50"
          iconColor="text-green-600"
        />
        <MetricCard
          icon={<ClipboardList size={18} />}
          label="Pending Requests"
          value={kpis.totalPendingRequests}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
        />
        <MetricCard
          icon={<Users size={18} />}
          label="Active Customers"
          value={kpis.totalActiveCustomers}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1">
        <div className="flex items-center gap-2 mb-5">
          <Filter size={20} className="text-[#3492ab]" />
          <h3 className="font-bold text-gray-800 text-lg">{t('filter.filter')}</h3>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">{t('filter.from')}</label>
              <div className="relative">
                <input
                  type="date"
                  value={draftFrom}
                  onChange={(e) => setDraftFrom(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                />
                <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">{t('filter.to')}</label>
              <div className="relative">
                <input
                  type="date"
                  value={draftTo}
                  onChange={(e) => setDraftTo(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                />
                <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 items-end">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">{t('filter.province')}</label>
              <div className="relative">
                <select
                  value={draftProvince}
                  onChange={(e) => setDraftProvince(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                >
                  <option value={allValue}>{allLabel}</option>
                  {user.provinces.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">{t('filter.sale')}</label>
              <div className="relative">
                <select
                  value={draftSaleId}
                  onChange={(e) => setDraftSaleId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                >
                  <option value={allValue}>{allLabel}</option>
                  {salesInScope.map((sale) => (
                    <option key={sale.id} value={sale.id}>
                      {sale.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyFilters}
            className="w-full p-3 rounded-xl bg-[#3492ab] text-white font-semibold text-sm hover:bg-[#267185] transition-colors"
          >
            {t('common.apply')}
          </button>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1 overflow-hidden">
        <h3 className="font-bold text-gray-800 text-lg text-left mb-4">{t('chart.revByDay')}</h3>
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
            <BarChart data={dayChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value: number) => formatCurrency(Number(value) || 0)} />
              <Bar dataKey="value" fill="#3492ab" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1 overflow-hidden">
        <h3 className="font-bold text-gray-800 text-lg text-left mb-4">{t('chart.revBySale')}</h3>
        <div className="h-56 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
            <BarChart data={saleChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value: number) => formatCurrency(Number(value) || 0)} />
              <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1 overflow-hidden relative">
        <h3 className="font-bold text-gray-800 text-lg text-left mb-4">{t('chart.revByProvince')}</h3>
        <div className="h-64 w-full min-w-0 relative">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
            <PieChart>
              <Pie
                data={provinceChartData}
                dataKey="value"
                nameKey="label"
                innerRadius={62}
                outerRadius={92}
                paddingAngle={2}
                stroke="none"
              >
                {provinceChartData.map((entry, index) => (
                  <Cell key={`${entry.label}-${index}`} fill={palette[index % palette.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatCurrency(Number(value) || 0)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Total</span>
            <span className="text-sm font-bold text-gray-900">{formatCurrency(kpis.totalRevenue)}</span>
          </div>
        </div>
        <div className="mt-2 space-y-1.5">
          {provinceChartData.map((row, index) => (
            <div key={row.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: palette[index % palette.length] }}
                />
                <span className="text-gray-700 truncate">{row.label}</span>
              </div>
              <span className="text-gray-900 font-semibold">{formatCurrency(row.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, iconBg, iconColor }: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-white p-3.5 rounded-xl shadow-sm border border-gray-100 flex flex-col items-start gap-2 min-h-[96px]">
      <div className={`p-2 ${iconBg} ${iconColor} rounded-lg`}>{icon}</div>
      <div>
        <span className="text-gray-500 text-[11px] font-semibold block leading-tight">{label}</span>
        <span className="text-lg font-bold text-gray-900 leading-tight">{text(value)}</span>
      </div>
    </div>
  );
}
