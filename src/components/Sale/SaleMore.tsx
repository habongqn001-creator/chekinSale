import React, { useState } from 'react';
import { User } from '../../types';
import { ChevronRight, FileCheck, CalendarDays, Send } from 'lucide-react';
import PhieuDangKy from './PhieuDangKy';
import BangChamCong from './BangChamCong';
import SaleRequest from './SaleRequest';

type SubView = 'menu' | 'phieu' | 'chamcong' | 'request';

export default function SaleMore({ user, onNavigate }: { user: User, onNavigate: (tab: any) => void }) {
  const [subView, setSubView] = useState<SubView>('menu');

  if (subView === 'phieu') return <PhieuDangKy user={user} onBack={() => setSubView('menu')} />;
  if (subView === 'chamcong') return <BangChamCong user={user} onBack={() => setSubView('menu')} />;
  if (subView === 'request') return <SaleRequest user={user} onBack={() => setSubView('menu')} />;

  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-xl font-bold text-gray-800 px-1">More</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          className="w-full p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => setSubView('phieu')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <FileCheck size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">Phiếu Đăng Ký</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => setSubView('chamcong')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <CalendarDays size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">Bảng chấm công</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => setSubView('request')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <Send size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">Request</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>
      </div>
    </div>
  );
}
