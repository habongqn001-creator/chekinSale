import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { User, Lang } from '../../types';
import { Home, Calendar, Menu, Users, MapPin, Globe } from 'lucide-react';
import { useI18n } from '../../i18nContext';
import { formatDateVN } from '../../utils';
import { BottomNavBtn, WeCareLogo } from '../../shared/components/ShellCommon';
import { getStoredToken, getStoredUser } from '../../services/auth/microsoftAuth';
import { fetchCrdfdEmployees } from '../../services/dataverse';
import {
  buildEmployeeProfile,
  normalizeEmployeeProfiles,
  type EmployeeProfileRecord,
} from '../../services/employeeProfileService';
const SupHome = lazy(() => import('./SupHome'));
const SupToday = lazy(() => import('./SupToday'));
const SupPlan = lazy(() => import('./SupPlan'));
const SaleCustomers = lazy(() => import('../Sale/SaleCustomers'));
const SupMore = lazy(() => import('./SupMore'));
const SupApprovals = lazy(() => import('./SupApprovals'));
const SupMonitor = lazy(() => import('./SupMonitor'));
const PhieuDangKy = lazy(() => import('../Sale/PhieuDangKy'));
const BangChamCong = lazy(() => import('../Sale/BangChamCong'));
const SaleRequest = lazy(() => import('../Sale/SaleRequest'));
const CongTacDeXuat = lazy(() => import('../Sale/CongTacDeXuat'));
const DeliveryTable = lazy(() => import('../Sale/DeliveryTable'));

interface Props {
  user: User;
  onLogout: () => void;
}

type Tab =
  | 'Home'
  | 'Today'
  | 'Plan'
  | 'Customers'
  | 'Search'
  | 'APPROVALS'
  | 'MONITOR'
  | 'LEAVE'
  | 'TIMEKEEPING'
  | 'REQUEST'
  | 'BUSINESS_PROPOSAL'
  | 'DELIVERY';

export default function SupShell({ user, onLogout }: Props) {
  const { t, lang, setLang } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>('Home');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [employeeProfiles, setEmployeeProfiles] = useState<EmployeeProfileRecord[]>([]);
  const [employeeLoadState, setEmployeeLoadState] = useState<'idle' | 'loaded' | 'error' | 'skipped'>('idle');
  const storedAuthUser = useMemo(() => getStoredUser(), [user.id, user.email]);
  const loginIdentifiers = useMemo(
    () => [user.email || '', storedAuthUser?.email || '', storedAuthUser?.username || ''],
    [user.email, storedAuthUser?.email, storedAuthUser?.username],
  );

  useEffect(() => {
    let mounted = true;

    const loadEmployeeProfiles = async () => {
      if (!getStoredToken()) {
        if (mounted) {
          setEmployeeProfiles([]);
          setEmployeeLoadState('skipped');
        }
        return;
      }

      try {
        const rows = await fetchCrdfdEmployees();
        if (!mounted) return;
        const normalized = normalizeEmployeeProfiles(rows);
        setEmployeeProfiles(normalized);
        setEmployeeLoadState('loaded');
      } catch (error) {
        if (mounted) {
          setEmployeeProfiles([]);
          setEmployeeLoadState('error');
        }
      }
    };

    setEmployeeLoadState('idle');
    loadEmployeeProfiles();
    return () => {
      mounted = false;
    };
  }, [loginIdentifiers.join('|')]);

  const fallbackProfileData = useMemo(
    () => ({
      name: user.name || '---',
      email: user.email || storedAuthUser?.email || storedAuthUser?.username || '---',
      startDate: user.start_date || '---',
      department: user.department || '---',
      market: user.provinces.length > 0 ? user.provinces.join(', ') : '---',
      jobTitle: user.position || user.role || '---',
    }),
    [user.name, user.email, user.start_date, user.department, user.provinces, storedAuthUser?.email, storedAuthUser?.username],
  );

  const profileData = useMemo(() => {
    if (employeeLoadState !== 'loaded') return fallbackProfileData;
    return buildEmployeeProfile(loginIdentifiers, employeeProfiles);
  }, [employeeLoadState, fallbackProfileData, loginIdentifiers, employeeProfiles]);

  const profileDisplayName = profileData.name !== '---' ? profileData.name : user.name || '---';
  const profileInitial = profileDisplayName.charAt(0)?.toUpperCase() || 'U';

  const renderContent = () => {
    switch (activeTab) {
      case 'Home':
        return <SupHome user={user} />;
      case 'Today':
        return <SupToday user={user} />;
      case 'Plan':
        return <SupPlan user={user} />;
      case 'Customers':
        return <SaleCustomers user={user} />;
      case 'Search':
        return <div className="p-8 text-center text-gray-500">{t('search.comingSoon')}</div>;
      case 'APPROVALS':
        return <SupApprovals user={user} onBack={() => setActiveTab('Home')} />;
      case 'MONITOR':
        return <SupMonitor user={user} onBack={() => setActiveTab('Home')} />;
      case 'LEAVE':
        return <PhieuDangKy user={user} onBack={() => setActiveTab('Home')} />;
      case 'TIMEKEEPING':
        return <BangChamCong user={user} onBack={() => setActiveTab('Home')} />;
      case 'REQUEST':
        return <SaleRequest user={user} onBack={() => setActiveTab('Home')} />;
      case 'BUSINESS_PROPOSAL':
        return <CongTacDeXuat user={user} onBack={() => setActiveTab('Home')} />;
      case 'DELIVERY':
        return <DeliveryTable user={user} onBack={() => setActiveTab('Home')} />;
      default:
        return <SupHome user={user} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-30 px-4 py-3 flex items-center gap-2">
        <button
          type="button"
          aria-label={t('nav.more')}
          onClick={() => setIsMenuOpen(true)}
          className="p-1 rounded-lg transition-colors text-[#3492ab] hover:bg-[#3492ab]/10"
        >
          <Menu size={22} />
        </button>
        <div className="flex-1 flex justify-start pl-2">
          <WeCareLogo />
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label={t('profile.title')}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-8 h-8 bg-[#3492ab]/10 rounded-full flex items-center justify-center text-[#3492ab] font-bold text-xs ring-2 ring-transparent focus:ring-[#3492ab]/30 transition-all"
          >
            {profileInitial}
          </button>

          {isProfileOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden py-2" onClick={(e) => e.stopPropagation()}>
                <div className="px-5 py-4 border-b border-gray-100 bg-[#3492ab]/5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#3492ab]/10 rounded-full flex items-center justify-center text-[#3492ab] font-bold text-lg shadow-inner">
                      {profileInitial}
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-800 truncate max-w-[180px]">{profileData.name}</p>
                      <p className="text-xs font-medium text-[#3492ab] truncate max-w-[180px]">{profileData.jobTitle}</p>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 space-y-3 border-b border-gray-100 bg-white">
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">{t('profile.phone')}:</span>
                    <span className="text-gray-900">{user.phone || '---'}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">{t('profile.email')}:</span>
                    <span className="text-gray-900 truncate">{profileData.email}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">{t('profile.startDate')}:</span>
                    <span className="text-gray-900">
                      {profileData.startDate !== '---' ? formatDateVN(profileData.startDate) : '---'}
                    </span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-center text-sm">
                    <span className="text-gray-500 font-medium">{t('profile.department')}:</span>
                    <span className="text-gray-900 break-words">{profileData.department}</span>
                  </div>
                  <div className="grid grid-cols-[100px_1fr] gap-2 items-start text-sm">
                    <span className="text-gray-500 font-medium mt-0.5">{t('profile.market')}:</span>
                    <span className="text-gray-900 leading-snug break-words">{profileData.market}</span>
                  </div>
                </div>

                <div className="py-1">
                  <div className="px-5 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Globe size={16} className="text-[#3492ab]" />
                      {t('settings.language')}
                    </div>
                    <select
                      value={lang}
                      onChange={(e) => {
                        const next = e.target.value as Lang;
                        setLang(next);
                      }}
                      className="text-sm border border-gray-200 rounded-lg px-2 py-1 bg-gray-50 focus:ring-1 focus:ring-[#3492ab] outline-none"
                    >
                      <option value="VI">Tieng Viet</option>
                      <option value="EN">English</option>
                    </select>
                  </div>
                  <button className="w-full text-left px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    {t('more.settings')}
                  </button>
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    {t('more.logout')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 transition-opacity" onClick={() => setIsMenuOpen(false)} />
      )}

      <div
        className={`fixed inset-y-0 left-0 w-80 bg-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WeCareLogo />
          </div>
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={() => setIsMenuOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SupMore
            user={user}
            onNavigate={(tab) => {
              setActiveTab(tab);
              setIsMenuOpen(false);
            }}
          />
        </div>
      </div>

      <main className="p-4 max-w-md mx-auto w-full">
        <Suspense fallback={null}>
          {renderContent()}
        </Suspense>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center z-20 safe-area-pb h-14">
        <BottomNavBtn label={t('nav.home')} icon={<Home size={24} />} active={activeTab === 'Home'} onClick={() => setActiveTab('Home')} />
        <BottomNavBtn label={t('nav.today')} icon={<MapPin size={24} />} active={activeTab === 'Today'} onClick={() => setActiveTab('Today')} />

        <div className="relative -top-5">
          <button
            type="button"
            aria-label={t('nav.search')}
            onClick={() => setActiveTab('Search')}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all border-4 border-white ${activeTab === 'Search' ? 'bg-[#3492ab] text-white scale-110' : 'bg-[#3492ab] text-white hover:bg-[#267185]'}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
        </div>

        <BottomNavBtn label={t('nav.customers')} icon={<Users size={24} />} active={activeTab === 'Customers'} onClick={() => setActiveTab('Customers')} />
        <BottomNavBtn label={t('nav.plan')} icon={<Calendar size={24} />} active={activeTab === 'Plan'} onClick={() => setActiveTab('Plan')} />
      </nav>
    </div>
  );
}
