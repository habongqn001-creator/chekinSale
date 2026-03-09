import React, { useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { text, todayVNDate } from '../../utils';
import { useI18n } from '../../i18nContext';

export default function SaleTasks({ user }: { user: User }) {
  const { t: tr } = useI18n();
  const [filter, setFilter] = useState<'Open' | 'Overdue' | 'Done'>('Open');
  const tasks = db.getTasksBySale(user.id);
  const today = todayVNDate();

  const filteredTasks = tasks.filter(t => {
    if (filter === 'Done') return t.status === 'Done';
    if (filter === 'Overdue') return t.status === 'Open' && t.due_date < today;
    return t.status === 'Open'; // Default Open includes overdue in some views, but here let's keep strict tabs or mix?
    // Let's make 'Open' show all Open, and 'Overdue' show only overdue open.
  });

  // Actually, standard UI pattern:
  // Open: All Open tasks
  // Overdue: Subset of Open that are overdue
  // Done: Done tasks

  const displayTasks = filter === 'Overdue'
    ? tasks.filter(t => t.status === 'Open' && t.due_date < today)
    : tasks.filter(t => t.status === (filter === 'Open' ? 'Open' : 'Done'));

  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-xl font-bold text-gray-800 px-1">{tr('tasks.title')}</h2>

      <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
        {(['Open', 'Overdue', 'Done'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === f ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            {f === 'Open' ? tr('tasks.open') : f === 'Overdue' ? tr('tasks.overdue') : tr('tasks.done')}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayTasks.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">{tr('tasks.noTasks')}</p>
        )}
        {displayTasks.map(t => (
          <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
            <h3 className="font-semibold text-gray-800">{text(t.title)}</h3>
            <div className="flex justify-between items-center mt-2">
              <span className={`text-xs font-medium ${t.priority === 'High' ? 'text-red-600' : 'text-gray-500'
                }`}>
                {text(t.priority)} {tr('tasks.priority')}
              </span>
              <span className={`text-xs ${t.due_date < today && t.status === 'Open' ? 'text-red-600 font-bold' : 'text-gray-500'
                }`}>
                {tr('tasks.due')}: {text(t.due_date)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
