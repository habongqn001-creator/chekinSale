import React, { useState } from 'react';
import { User, WeeklyPlan } from '../../types';
import { db } from '../../data';
import { formatDateVN, text } from '../../utils';
import { useI18n } from '../../i18nContext';
import { ArrowLeft, ChevronRight, Check, X, Users } from 'lucide-react';

type Tab = 'PLAN' | 'PRICE' | 'APPROVED';

function withCount(template: string, count: number): string {
  return template.replace('{count}', String(count));
}

export default function SupApprovals({ user, onBack }: { user: User; onBack: () => void }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>('PLAN');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const plans =
    activeTab === 'PLAN'
      ? db.getWeeklyPlansByStatus('Submitted')
      : activeTab === 'APPROVED'
        ? db.getWeeklyPlansByStatus('Approved')
        : [];

  const sprRequests =
    activeTab === 'PRICE'
      ? db.getSpecialPriceRequests().filter((r) => r.status === 'Pending')
      : activeTab === 'APPROVED'
        ? db.getSpecialPriceRequests().filter((r) => r.status === 'Approved')
        : [];

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  if (selectedPlan) {
    return <PlanDetail plan={selectedPlan} onBack={() => setSelectedPlanId(null)} />;
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">{t('approvals.title')}</h2>
      </div>

      <div className="flex bg-gray-100 rounded-xl p-1">
        {([
          { id: 'PLAN', label: t('approvals.planTab') },
          { id: 'PRICE', label: t('approvals.priceTab') },
          { id: 'APPROVED', label: t('approvals.approvedTab') },
        ] as { id: Tab; label: string }[]).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === tab.id ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {plans.length === 0 && sprRequests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">{t('approvals.noData')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeTab === 'PRICE'
            ? sprRequests.map((r) => {
                const customer = db.getCustomerById(r.customer_id);
                const product = db.getProducts().find((p) => p.id === r.product_id);
                return (
                  <div key={r.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{text(product?.name)}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{text(customer?.name)}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">{t('status.pending')}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          db.updateSpecialPriceRequest(r.id, 'Rejected');
                          setActiveTab('PRICE');
                        }}
                        className="flex-1 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl"
                      >
                        {t('approvals.reject')}
                      </button>
                      <button
                        onClick={() => {
                          db.updateSpecialPriceRequest(r.id, 'Approved');
                          setActiveTab('PRICE');
                        }}
                        className="flex-1 py-2 bg-green-600 text-white text-xs font-bold rounded-xl"
                      >
                        {t('approvals.approve')}
                      </button>
                    </div>
                  </div>
                );
              })
            : plans.map((p) => {
                const sale = db.getUsers().find((u) => u.id === p.sale_id);
                return (
                  <div
                    key={p.id}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all"
                    onClick={() => setSelectedPlanId(p.id)}
                  >
                    <div>
                      <h3 className="font-bold text-gray-800">{text(sale?.name || 'Unknown Sale')}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-500">{t('approvals.week')}: {text(p.week_start)}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {p.status === 'Approved' ? t('status.approved') : t('status.submitted')}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-gray-300" />
                  </div>
                );
              })}
        </div>
      )}
    </div>
  );
}

function PlanDetail({ plan, onBack }: { plan: WeeklyPlan; onBack: () => void }) {
  const { t } = useI18n();
  const sale = db.getUsers().find((u) => u.id === plan.sale_id);
  const visitorPlans = db.visitPlans.filter((vp) => vp.sale_id === plan.sale_id).slice(0, 5);

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-gray-800">{t('approvals.planDetail')}</h2>
          <p className="text-xs text-gray-500">{text(sale?.name)} - {text(plan.week_start)}</p>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">{t('approvals.visitPoints')}</h3>
        <div className="space-y-3">
          {visitorPlans.length === 0 ? (
            <p className="text-center py-8 text-gray-400 text-sm italic">{t('approvals.noVisitPoints')}</p>
          ) : (
            visitorPlans.map((vp) => (
              <div key={vp.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{formatDateVN(vp.plan_date)} - {vp.district}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Users size={12} className="text-purple-400" />
                      <span className="text-xs text-gray-500">{t('approvals.customerCount')}: {db.getPlanLines(vp.id).length}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-2 border-t border-gray-50 pt-3">
                  {db.getPlanLines(vp.id)
                    .slice(0, 3)
                    .map((line) => (
                      <div key={line.id} className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-300" />
                        <span className="truncate">{text(line.customer_name_snapshot)}</span>
                      </div>
                    ))}
                  {db.getPlanLines(vp.id).length > 3 && (
                    <p className="text-[10px] text-gray-400 italic">{withCount(t('approvals.moreCustomers'), db.getPlanLines(vp.id).length - 3)}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {plan.status === 'Submitted' && (
        <div className="flex gap-3 pt-4 sticky bottom-24">
          <button
            onClick={() => {
              db.updateWeeklyPlanStatus(plan.id, 'Rejected');
              onBack();
            }}
            className="flex-1 py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
          >
            <X size={18} />
            {t('approvals.reject')}
          </button>
          <button
            onClick={() => {
              db.updateWeeklyPlanStatus(plan.id, 'Approved');
              onBack();
            }}
            className="flex-1 py-3 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
          >
            <Check size={18} />
            {t('approvals.approve')}
          </button>
        </div>
      )}
    </div>
  );
}
