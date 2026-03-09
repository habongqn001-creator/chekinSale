import React from 'react';
import { User } from '../../types';
import { useI18n } from '../../i18nContext';
import {
  ChevronRight,
  ClipboardCheck,
  BarChart3,
  Settings,
  HelpCircle,
  Bell,
  FileText,
  Clock,
  Send,
  BriefcaseBusiness,
  Truck,
} from 'lucide-react';

export default function SupMore({ user, onNavigate }: { user: User; onNavigate: (tab: any) => void }) {
  const { t } = useI18n();

  return (
    <div className="space-y-4 pb-20 bg-gray-50 min-h-screen">
      <h2 className="text-xl font-bold text-gray-800 px-1">{t('nav.more')}</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
        <MenuButton
          icon={<ClipboardCheck size={20} />}
          label={t('more.approvals')}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          onClick={() => onNavigate('APPROVALS')}
        />
        <MenuButton
          icon={<BarChart3 size={20} />}
          label={t('more.monitor')}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
          onClick={() => onNavigate('MONITOR')}
        />
        <MenuButton
          icon={<FileText size={20} />}
          label={t('more.form')}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          onClick={() => onNavigate('LEAVE')}
        />
        <MenuButton
          icon={<Clock size={20} />}
          label={t('more.attendance')}
          iconBg="bg-green-50"
          iconColor="text-green-600"
          onClick={() => onNavigate('TIMEKEEPING')}
        />
        <MenuButton
          icon={<Send size={20} />}
          label={t('more.request')}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          onClick={() => onNavigate('REQUEST')}
        />
        <MenuButton
          icon={<BriefcaseBusiness size={20} />}
          label={t('tripProposal.title')}
          iconBg="bg-teal-50"
          iconColor="text-teal-600"
          onClick={() => onNavigate('BUSINESS_PROPOSAL')}
        />
        <MenuButton
          icon={<Truck size={20} />}
          label={t('delivery.menu')}
          iconBg="bg-cyan-50"
          iconColor="text-cyan-700"
          onClick={() => onNavigate('DELIVERY')}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50 mt-6">
        <MenuButton icon={<HelpCircle size={20} />} label={t('supMore.helpCenter')} iconBg="bg-gray-50" iconColor="text-gray-500" />
        <MenuButton icon={<Bell size={20} />} label={t('supMore.notifications')} iconBg="bg-gray-50" iconColor="text-gray-500" />
        <MenuButton icon={<Settings size={20} />} label={t('supMore.systemSettings')} iconBg="bg-gray-50" iconColor="text-gray-500" />
      </div>

      <div className="px-4 py-8 text-center">
        <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">Supervisor App v1.0.5</p>
      </div>
    </div>
  );
}

function MenuButton({
  icon,
  label,
  iconBg,
  iconColor,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  iconBg: string;
  iconColor: string;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors group">
      <div className="flex items-center gap-4">
        <div className={`p-2.5 ${iconBg} ${iconColor} rounded-2xl transition-transform group-active:scale-95`}>{icon}</div>
        <span className="text-sm font-bold text-gray-700">{label}</span>
      </div>
      <ChevronRight size={18} className="text-gray-300" />
    </button>
  );
}
