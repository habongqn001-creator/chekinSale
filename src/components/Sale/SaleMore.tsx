import React from 'react';
import { User } from '../../types';
import { ChevronRight, FileCheck, CalendarDays, Send, BriefcaseBusiness, Truck } from 'lucide-react';
import { useI18n } from '../../i18nContext';

export default function SaleMore({ user, onNavigate }: { user: User, onNavigate: (tab: any) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-xl font-bold text-gray-800 px-1">{t('nav.more')}</h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          className="w-full p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => onNavigate('phieu')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <FileCheck size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">{t('more.form')}</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => onNavigate('chamcong')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <CalendarDays size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">{t('more.attendance')}</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 border-b border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => onNavigate('request')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
              <Send size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">{t('more.request')}</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => onNavigate('congtac')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
              <BriefcaseBusiness size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">{t('tripProposal.title')}</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>

        <button
          className="w-full p-4 border-t border-gray-100 flex justify-between items-center hover:bg-gray-50 transition-colors"
          onClick={() => onNavigate('delivery')}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-100 rounded-lg text-cyan-700">
              <Truck size={18} />
            </div>
            <span className="text-sm font-medium text-gray-700">{t('delivery.menu')}</span>
          </div>
          <ChevronRight size={16} className="text-gray-400" />
        </button>
      </div>
    </div>
  );
}
