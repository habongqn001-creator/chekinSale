import React, { useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { text, todayVNDate } from '../../utils';
import { ArrowLeft, Filter, MapPin, Users, Calendar, ChevronRight, CheckCircle2, Circle } from 'lucide-react';

export default function SupMonitor({ user, onBack }: { user: User, onBack: () => void }) {
  const [date, setDate] = useState(todayVNDate());
  const [province, setProvince] = useState('');
  const [saleId, setSaleId] = useState('');
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

  const sales = db.getSalesBySup(user.id).filter(s => {
    const matchesProvince = !province || s.provinces.includes(province);
    const matchesSale = !saleId || s.id === saleId;
    return matchesProvince && matchesSale;
  });

  if (selectedSaleId) {
    const s = db.getUsers().find(u => u.id === selectedSaleId);
    if (s) return <SaleDetail sale={s} date={date} onBack={() => setSelectedSaleId(null)} />;
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">Giám sát đội ngũ</h2>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none"
            />
          </div>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={province}
              onChange={e => setProvince(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
            >
              <option value="">Tất cả Tỉnh</option>
              {user.provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div className="relative">
          <Users size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <select
            value={saleId}
            onChange={e => setSaleId(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-purple-200 outline-none appearance-none"
          >
            <option value="">Tất cả Nhân viên</option>
            {db.getSalesBySup(user.id).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {/* Sales List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">Kết quả giám sát</h3>
        {sales.length === 0 ? (
          <p className="text-center py-8 text-gray-400 text-sm italic">Không có nhân viên nào phù hợp.</p>
        ) : (
          sales.map(s => (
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
                  <p className="text-xs font-bold text-gray-700">14/20</p>
                  <p className="text-[10px] text-gray-400 uppercase font-black">Viếng thăm</p>
                </div>
                <ChevronRight size={18} className="text-gray-300" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SaleDetail({ sale, date, onBack }: { sale: any, date: string, onBack: () => void }) {
  const plan = db.visitPlans.find(p => p.sale_id === sale.id && p.plan_date === date);
  const lines = plan ? db.getPlanLines(plan.id) : [];

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Lịch trình: {text(sale.name)}</h2>
          <p className="text-xs text-gray-500">Ngày: {date.split('-').reverse().join('/')}</p>
        </div>
      </div>

      {!plan ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <p className="text-gray-400 italic text-sm">Không có kế hoạch viếng thăm vào ngày này.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 flex justify-between items-center">
            <div>
              <p className="text-xs font-bold text-purple-700 uppercase tracking-widest">Khu vực</p>
              <p className="text-lg font-black text-purple-900">{text(plan.district)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-purple-700 uppercase tracking-widest">Tiến độ</p>
              <p className="text-lg font-black text-purple-900">4 / {lines.length}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 ml-1">Danh sách khách hàng</h3>
            {lines.map((line, idx) => {
              // Mock visit status
              const isVisited = idx % 2 === 0;
              return (
                <div key={line.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{text(line.customer_name_snapshot)}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{text(line.customer_address_snapshot)}</p>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full ${isVisited ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                    {isVisited ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span className="text-[10px] font-black uppercase tracking-tighter">
                      {isVisited ? 'Đã viếng thăm' : 'Chưa viếng thăm'}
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
