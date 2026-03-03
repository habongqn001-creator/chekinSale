import React, { useState } from 'react';
import { User } from '../../types';
import { Home, MapPin, Users, ClipboardList, Menu, Calendar } from 'lucide-react';
import SaleHome from './SaleHome';
import SaleToday from './SaleToday';
import SaleCustomers from './SaleCustomers';
import SaleTasks from './SaleTasks';
import SalePlan from './SalePlan';
import SaleMore from './SaleMore';

interface Props {
  user: User;
  onLogout: () => void;
}

type Tab = 'Home' | 'Today' | 'Customers' | 'Tasks' | 'Plan' | 'More';

export default function SaleShell({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('Home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'Home': return <SaleHome user={user} />;
      case 'Today': return <SaleToday user={user} />;
      case 'Customers': return <SaleCustomers user={user} />;
      case 'Tasks': return <SaleTasks user={user} />;
      case 'Plan': return <SalePlan user={user} />;
      case 'More': return <SaleMore user={user} onNavigate={setActiveTab} />;
      default: return <SaleHome user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30 px-4 py-3 flex justify-between items-center">
        <h1 className="font-bold text-lg text-blue-900">Sale App</h1>
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-xs ring-2 ring-transparent focus:ring-blue-300 transition-all"
          >
            {user.name.charAt(0)}
          </button>

          {isProfileOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden py-2" onClick={e => e.stopPropagation()}>
                <div className="px-5 py-4 border-b border-gray-100 bg-blue-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-lg shadow-inner">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-800">{user.name}</p>
                      <p className="text-xs font-medium text-blue-600">{user.position || user.role}</p>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 space-y-3 border-b border-gray-100 bg-white">
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">SĐT:</span>
                    <span className="text-gray-900">{user.phone || '---'}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">Email:</span>
                    <span className="text-gray-900 truncate">{user.email || '---'}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">Ngày vào làm:</span>
                    <span className="text-gray-900">{user.start_date ? user.start_date.split('-').reverse().join('/') : '---'}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">Phòng ban:</span>
                    <span className="text-gray-900">{user.department || '---'}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-start text-sm">
                    <span className="text-gray-500 font-medium mt-0.5">Thị trường:</span>
                    <span className="text-gray-900 leading-snug">{user.provinces.join(', ')}</span>
                  </div>
                </div>

                <div className="py-1">
                  <button className="w-full text-left px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    Settings
                  </button>
                  <button
                    onClick={() => { setIsProfileOpen(false); onLogout(); }}
                    className="w-full text-left px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 max-w-md mx-auto w-full">
        {renderContent()}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 flex justify-around items-center z-20 safe-area-pb">
        <NavBtn label="Home" icon={<Home size={20} />} active={activeTab === 'Home'} onClick={() => setActiveTab('Home')} />
        <NavBtn label="Today" icon={<MapPin size={20} />} active={activeTab === 'Today'} onClick={() => setActiveTab('Today')} />
        <NavBtn label="Customers" icon={<Users size={20} />} active={activeTab === 'Customers'} onClick={() => setActiveTab('Customers')} />
        <NavBtn label="Plan" icon={<Calendar size={20} />} active={activeTab === 'Plan'} onClick={() => setActiveTab('Plan')} />
        <NavBtn label="More" icon={<Menu size={20} />} active={activeTab === 'More'} onClick={() => setActiveTab('More')} />
      </nav>
    </div>
  );
}

function NavBtn({ label, icon, active, onClick }: { label: string, icon: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full py-1 transition-colors ${active ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
    >
      <div className="mb-1">{icon}</div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
