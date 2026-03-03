import React, { useState } from 'react';
import { User } from '../../types';
import { text } from '../../utils';
import {
  ChevronRight,
  ClipboardCheck,
  BarChart3,
  Settings,
  HelpCircle,
  Bell,
  FileText,
  Clock,
  Send
} from 'lucide-react';
import SupApprovals from './SupApprovals';
import SupMonitor from './SupMonitor';
import PhieuDangKy from '../Sale/PhieuDangKy';
import BangChamCong from '../Sale/BangChamCong';
import SaleRequest from '../Sale/SaleRequest';

type SubView = 'MENU' | 'APPROVALS' | 'MONITOR' | 'LEAVE' | 'TIMEKEEPING' | 'REQUEST';

export default function SupMore({ user }: { user: User }) {
  const [subView, setSubView] = useState<SubView>('MENU');

  if (subView === 'APPROVALS') return <SupApprovals user={user} onBack={() => setSubView('MENU')} />;
  if (subView === 'MONITOR') return <SupMonitor user={user} onBack={() => setSubView('MENU')} />;
  if (subView === 'LEAVE') return <PhieuDangKy user={user} onBack={() => setSubView('MENU')} />;
  if (subView === 'TIMEKEEPING') return <BangChamCong user={user} onBack={() => setSubView('MENU')} />;
  if (subView === 'REQUEST') return <SaleRequest user={user} onBack={() => setSubView('MENU')} />;

  return (
    <div className="space-y-4 pb-20 bg-gray-50 min-h-screen">
      <h2 className="text-xl font-bold text-gray-800 px-1">Thêm</h2>

      {/* Main Functions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
        <MenuButton
          icon={<ClipboardCheck size={20} />}
          label="Phê duyệt (Approvals)"
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          onClick={() => setSubView('APPROVALS')}
        />
        <MenuButton
          icon={<BarChart3 size={20} />}
          label="Giám sát (Monitor)"
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
          onClick={() => setSubView('MONITOR')}
        />
        <MenuButton
          icon={<FileText size={20} />}
          label="Phiếu Đăng Ký"
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          onClick={() => setSubView('LEAVE')}
        />
        <MenuButton
          icon={<Clock size={20} />}
          label="Bảng Chấm Công chi tiết"
          iconBg="bg-green-50"
          iconColor="text-green-600"
          onClick={() => setSubView('TIMEKEEPING')}
        />
        <MenuButton
          icon={<Send size={20} />}
          label="Request"
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          onClick={() => setSubView('REQUEST')}
        />
      </div>

      {/* System Settings Group */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50 mt-6">
        <MenuButton
          icon={<HelpCircle size={20} />}
          label="Trung tâm hỗ trợ"
          iconBg="bg-gray-50"
          iconColor="text-gray-500"
        />
        <MenuButton
          icon={<Bell size={20} />}
          label="Thông báo"
          iconBg="bg-gray-50"
          iconColor="text-gray-500"
        />
        <MenuButton
          icon={<Settings size={20} />}
          label="Cài đặt hệ thống"
          iconBg="bg-gray-50"
          iconColor="text-gray-500"
        />
      </div>

      <div className="px-4 py-8 text-center">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Supervisor App v1.0.5</p>
      </div>
    </div>
  );
}

function MenuButton({ icon, label, iconBg, iconColor, onClick }: {
  icon: React.ReactNode,
  label: string,
  iconBg: string,
  iconColor: string,
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2.5 ${iconBg} ${iconColor} rounded-2xl transition-transform group-active:scale-95`}>
          {icon}
        </div>
        <span className="text-sm font-bold text-gray-700">{label}</span>
      </div>
      <ChevronRight size={18} className="text-gray-300" />
    </button>
  );
}
