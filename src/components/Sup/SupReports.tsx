import React from 'react';
import { User } from '../../types';
import { text } from '../../utils';

export default function SupReports({ user }: { user: User }) {
  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-xl font-bold text-gray-800 px-1">Reports</h2>
      
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-2">Team Performance</h3>
        <p className="text-xs text-gray-500 mb-4">This Month</p>
        
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Completion Rate</span>
              <span className="font-bold">85%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 w-[85%]" />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Strike Rate</span>
              <span className="font-bold">60%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-[60%]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
