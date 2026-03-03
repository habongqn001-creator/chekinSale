import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import { text, formatCurrency } from '../../utils';
import { db } from '../../data';
import {
  Filter,
  ShoppingBag,
  Users,
  Package,
  Heart,
  Calendar,
  ChevronDown
} from 'lucide-react';

export default function SupHome({ user }: { user: User }) {
  const [fromDate, setFromDate] = useState('2026-01-03');
  const [toDate, setToDate] = useState('2026-03-03');
  const [province, setProvince] = useState('Tất cả');
  const [district, setDistrict] = useState('Tất cả');
  const [saleStaff, setSaleStaff] = useState('Tất cả Sale');
  const [revenueToggle, setRevenueToggle] = useState<'Ngày' | 'Tháng'>('Ngày');

  // Simple demo metrics based on requested design
  const metrics = {
    orders: 0,
    buyingCustomers: 0,
    productGroups: 0,
    caringVisits: 0,
    caringCustomers: 0
  };

  return (
    <div className="space-y-4 pb-20 bg-gray-50 min-h-screen">
      {/* 1. Filter Section */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1">
        <div className="flex items-center gap-2 mb-5">
          <Filter size={20} className="text-purple-600" />
          <h3 className="font-bold text-gray-800 text-lg">Bộ lọc</h3>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Từ ngày</label>
              <div className="relative">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Đến ngày</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Tỉnh/Thành</label>
              <div className="relative">
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                >
                  <option>Tất cả</option>
                  <option>Khánh Hòa</option>
                  <option>Bình Định</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Quận/Huyện</label>
              <div className="relative">
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
                >
                  <option>Tất cả</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Nhân viên Sale</label>
            <div className="relative">
              <select
                value={saleStaff}
                onChange={(e) => setSaleStaff(e.target.value)}
                className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm appearance-none focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none transition-all"
              >
                <option>Tất cả Sale</option>
                <option>Nguyen Van A</option>
                <option>Tran Thi B</option>
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mx-1">
        <MetricCard
          icon={<ShoppingBag size={20} />}
          label="Đơn hàng"
          value={metrics.orders}
          iconBg="bg-blue-50"
          iconColor="text-blue-500"
        />
        <MetricCard
          icon={<Users size={20} />}
          label="Khách hàng mua"
          value={metrics.buyingCustomers}
          iconBg="bg-green-50"
          iconColor="text-green-500"
        />
        <MetricCard
          icon={<Package size={20} />}
          label="Nhóm SP bán"
          value={metrics.productGroups}
          iconBg="bg-orange-50"
          iconColor="text-orange-500"
        />
        <MetricCard
          icon={<Heart size={20} />}
          label="Chăm sóc"
          value={`${metrics.caringVisits} lượt / ${metrics.caringCustomers} KH`}
          iconBg="bg-purple-50"
          iconColor="text-purple-500"
        />
      </div>

      {/* 3. Revenue Section */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mx-1">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-gray-800 text-lg text-left">Doanh số</h3>
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {(['Ngày', 'Tháng'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setRevenueToggle(mode)}
                className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all ${revenueToggle === mode
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl">
          <p className="text-gray-300 text-sm italic">Chưa có dữ liệu biểu đồ</p>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, iconBg, iconColor }: {
  icon: React.ReactNode,
  label: string,
  value: string | number,
  iconBg: string,
  iconColor: string
}) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-start gap-3">
      <div className={`p-2.5 ${iconBg} ${iconColor} rounded-xl`}>
        {icon}
      </div>
      <div>
        <span className="text-gray-500 text-sm font-medium block mb-1">{label}</span>
        <span className="text-2xl font-bold text-gray-900">{text(value)}</span>
      </div>
    </div>
  );
}
