import React, { useState } from 'react';
import { User, WeeklyPlan } from '../../types';
import { db } from '../../data';
import { text } from '../../utils';
import { ArrowLeft, ChevronRight, Check, X, MapPin, Users } from 'lucide-react';

type Tab = 'Chưa duyệt' | 'Đã duyệt';

export default function SupApprovals({ user, onBack }: { user: User, onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('Chưa duyệt');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const plans = db.getWeeklyPlansByStatus(activeTab === 'Chưa duyệt' ? 'Submitted' : 'Approved');
  const selectedPlan = plans.find(p => p.id === selectedPlanId);

  if (selectedPlan) {
    return <PlanDetail plan={selectedPlan} onBack={() => setSelectedPlanId(null)} />;
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-gray-800 flex-1">Phê duyệt</h2>
      </div>

      <div className="flex bg-gray-100 rounded-xl p-1">
        {(['Chưa duyệt', 'Đã duyệt'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === t ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">Không có kế hoạch nào {activeTab.toLowerCase()}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map(p => {
            const sale = db.getUsers().find(u => u.id === p.sale_id);
            return (
              <div
                key={p.id}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all"
                onClick={() => setSelectedPlanId(p.id)}
              >
                <div>
                  <h3 className="font-bold text-gray-800">{text(sale?.name || 'Unknown Sale')}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">Tuần: {text(p.week_start)}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {p.status}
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

function PlanDetail({ plan, onBack }: { plan: WeeklyPlan, onBack: () => void }) {
  const sale = db.getUsers().find(u => u.id === plan.sale_id);
  // In a real app we'd fetch lines for this weekly plan. 
  // For now we'll mock it with some visit plans.
  const visitorPlans = db.visitPlans.filter(vp => vp.sale_id === plan.sale_id).slice(0, 5);

  return (
    <div className="space-y-4 pb-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Chi tiết kế hoạch</h2>
          <p className="text-xs text-gray-500">{text(sale?.name)} - {text(plan.week_start)}</p>
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Danh sách điểm viếng thăm</h3>
        <div className="space-y-3">
          {visitorPlans.length === 0 ? (
            <p className="text-center py-8 text-gray-400 text-sm italic">Không có chi tiết điểm viếng thăm.</p>
          ) : (
            visitorPlans.map((vp, idx) => (
              <div key={vp.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{vp.plan_date.split('-').reverse().join('/')} - {vp.district}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Users size={12} className="text-purple-400" />
                      <span className="text-xs text-gray-500">Số lượng KH: {db.getPlanLines(vp.id).length}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-2 border-t border-gray-50 pt-3">
                  {db.getPlanLines(vp.id).slice(0, 3).map(line => (
                    <div key={line.id} className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-300" />
                      <span className="truncate">{text(line.customer_name_snapshot)}</span>
                    </div>
                  ))}
                  {db.getPlanLines(vp.id).length > 3 && (
                    <p className="text-[10px] text-gray-400 italic">...và {db.getPlanLines(vp.id).length - 3} khách hàng khác</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {plan.status === 'Submitted' && (
        <div className="flex gap-3 pt-4 sticky bottom-24">
          <button className="flex-1 py-3 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
            <X size={18} />
            Từ chối
          </button>
          <button className="flex-1 py-3 bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
            <Check size={18} />
            Phê duyệt
          </button>
        </div>
      )}
    </div>
  );
}
