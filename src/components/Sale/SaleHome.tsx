import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import {
  todayVNDate,
  getLast30DaysStart,
  getStartOfWeek,
  getEndOfWeek,
  getStartOfMonth,
  getEndOfMonth,
  isWithinRange,
  normalizeTier,
  formatCurrency,
  text,
  toDateOnlyVN
} from '../../utils';
import {
  Calendar,
  ChevronDown,
  TrendingUp,
  Users,
  ClipboardList,
  AlertCircle,
  Bell
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  user: User;
}

type DateRangePreset = 'This Month' | 'Last 30 Days' | 'This Week';

export default function SaleHome({ user }: Props) {
  const [preset, setPreset] = useState<DateRangePreset>('This Month');
  const [fromDate, setFromDate] = useState(getStartOfMonth());
  const [toDate, setToDate] = useState(todayVNDate());

  // Trigger for recalculation
  const [calcTrigger, setCalcTrigger] = useState(0);

  const handleApply = () => {
    setCalcTrigger(prev => prev + 1);
  };

  const handlePresetChange = (p: DateRangePreset) => {
    setPreset(p);
    const today = todayVNDate();
    if (p === 'This Month') {
      setFromDate(getStartOfMonth());
      setToDate(today);
    } else if (p === 'Last 30 Days') {
      setFromDate(getLast30DaysStart());
      setToDate(today);
    } else if (p === 'This Week') {
      setFromDate(getStartOfWeek());
      setToDate(today); // or end of week if we want future
    }
  };

  // --- Metrics Calculation ---
  const metrics = useMemo(() => {
    const customers = db.getCustomersBySale(user.id);
    const tasks = db.getTasksBySale(user.id);
    const visits = db.getVisitsBySale(user.id);
    const orders = db.getOrdersBySale(user.id);
    const kpi = db.getKPI(user.id, fromDate.substring(0, 7)); // KPI based on start month

    // 1. Tier Breakdown
    const tiers: Record<string, number> = {
      Diamond: 0, Platinum: 0, Gold: 0, Silver: 0, Regular: 0, New: 0
    };
    customers.forEach(c => {
      const t = normalizeTier(c.tier);
      if (tiers[t] !== undefined) tiers[t]++;
    });

    // 2. Revenue vs KPI
    const revenue = orders
      .filter(o => o.status === 'Created' && isWithinRange(toDateOnlyVN(o.requested_time), fromDate, toDate))
      .reduce((sum, o) => sum + o.total_amount, 0);

    const target = kpi ? kpi.target_revenue : 1; // avoid div by 0
    const percent = Math.round((revenue / target) * 100);

    // 3. Customer Care
    const visitedCustomerIds = new Set(
      visits
        .filter(v => isWithinRange(toDateOnlyVN(v.checkin_time), fromDate, toDate))
        .map(v => v.customer_id)
    );
    const visitedCount = visitedCustomerIds.size;
    const managedCount = customers.length;

    // 4. Tasks
    const openTasks = tasks.filter(t => t.status === 'Open');
    const customersWithTasks = new Set(openTasks.map(t => t.customer_id)).size;

    const todayStr = todayVNDate();
    const overdueTasks = openTasks.filter(t => t.due_date < todayStr);
    const customersWithOverdue = new Set(overdueTasks.map(t => t.customer_id)).size;

    return {
      tiers,
      revenue,
      target,
      percent,
      visitedCount,
      managedCount,
      customersWithTasks,
      customersWithOverdue
    };
  }, [user.id, calcTrigger, fromDate, toDate]); // Recalc when trigger or dates change (after apply)

  return (
    <div className="space-y-4 pb-20">
      {/* A) Date Range Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {(['This Month', 'Last 30 Days', 'This Week'] as DateRangePreset[]).map(p => (
            <button
              key={p}
              onClick={() => handlePresetChange(p)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${preset === p
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {text(p)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">From</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">To</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>

        <button
          onClick={handleApply}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          Apply Filter
        </button>
      </div>

      {/* B) Tier Breakdown Chart */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4">
        <h3 className="font-semibold text-gray-800 text-sm mb-4">Phân hạng Khách hàng</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={Object.entries(metrics.tiers).map(([name, value]) => ({ name, value }))}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#F3F4F6' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* C) Revenue vs KPI */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <TrendingUp size={18} />
            </div>
            <h3 className="font-semibold text-gray-800">Revenue</h3>
          </div>
          <span className={`text-sm font-bold ${metrics.percent >= 100 ? 'text-green-600' : 'text-orange-500'}`}>
            {text(metrics.percent)}%
          </span>
        </div>

        <div className="mb-2">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-500">Achieved</span>
            <span className="font-medium text-gray-900">{formatCurrency(metrics.revenue)}</span>
          </div>
          <div className="flex justify-between text-xs mb-2">
            <span className="text-gray-500">Target</span>
            <span className="font-medium text-gray-900">{formatCurrency(metrics.target)}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${metrics.percent >= 100 ? 'bg-green-500' : 'bg-orange-500'}`}
              style={{ width: `${Math.min(metrics.percent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* D) Customer Care */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Users size={18} />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">Care</h3>
          </div>
          <div className="flex items-end gap-1">
            <span className="text-2xl font-bold text-gray-900">{text(metrics.visitedCount)}</span>
            <span className="text-sm text-gray-400 mb-1">/ {text(metrics.managedCount)}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Customers visited</p>
        </div>

        {/* E) Tasks */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <ClipboardList size={18} />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">Tasks</h3>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">To Do</span>
              <span className="font-bold text-gray-900">{text(metrics.customersWithTasks)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-red-500">Overdue</span>
              <span className="font-bold text-red-600">{text(metrics.customersWithOverdue)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* F) Recent Notifications */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
              <Bell size={18} />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">Notifications</h3>
          </div>
          <span className="text-xs text-blue-600 font-medium">View All</span>
        </div>
        <div className="space-y-3">
          <div className="flex gap-3 items-start p-2 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="w-2 h-2 mt-1.5 rounded-full bg-red-500 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-800 font-medium">Urgent: Submit Weekly Plan</p>
              <p className="text-xs text-gray-500 mt-0.5">2 hours ago</p>
            </div>
          </div>
          <div className="flex gap-3 items-start p-2 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-800 font-medium">New product launch: Energy Drink X</p>
              <p className="text-xs text-gray-500 mt-0.5">Yesterday</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
