import React, { useState } from 'react';
import { User } from '../types';
import { db } from '../data';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useI18n } from '../i18nContext';
import { loginWithPopup, type UserInfo as MicrosoftUserInfo } from '../services/auth/microsoftAuth';
import { fetchCrdfdEmployees } from '../services/dataverse';
import {
  getEmployeeStartDate,
  normalizeEmail,
  normalizeEmployeeProfiles,
  type EmployeeProfileRecord,
} from '../services/employeeProfileService';
import { APP_MODE, DUAL_MODE_EMAIL } from '../constants/appModes';
import { appModeToUserRole, resolveLoginAccess } from '../services/permissionService';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

type DualRoleContext = {
  authUser: MicrosoftUserInfo;
  employee?: EmployeeProfileRecord;
};

// Demo passwords mapped by user id
const DEMO_PASSWORDS: Record<string, string> = {
  saleA: 'password123',
  saleB: 'password123',
  sup1: 'password123',
};

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMicrosoftLoading, setIsMicrosoftLoading] = useState(false);
  const [dualRoleUser, setDualRoleUser] = useState<DualRoleContext | null>(null);

  const buildUserFromMode = (
    authUser: MicrosoftUserInfo,
    employee: EmployeeProfileRecord | undefined,
    mode: 'sale' | 'supervisor',
    forcedRole?: 'SALE' | 'SUP',
  ): User => {
    const role = forcedRole || appModeToUserRole(mode) || authUser.role;
    const loginEmail = normalizeEmail(authUser.email || authUser.username);
    const isDualModeTestUser = loginEmail === normalizeEmail(DUAL_MODE_EMAIL);
    const userId =
      isDualModeTestUser && role === 'SUP'
        ? 'sup1'
        : isDualModeTestUser && role === 'SALE'
          ? 'saleA'
          : employee?.employee_id || authUser.id;

    const startDate = getEmployeeStartDate(employee);

    return {
      id: userId,
      name: employee?.employee_name || authUser.name || authUser.username,
      role,
      provinces: authUser.provinces,
      email: employee?.email || authUser.email || authUser.username,
      position: employee?.job_title || authUser.position,
      department: employee?.department || authUser.department,
      start_date: startDate !== '---' ? startDate : undefined,
    };
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError(t('login.enterEmail'));
      return;
    }
    if (!password.trim()) {
      setError(t('login.enterPassword'));
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const users = db.getUsers();
      const user = users.find(u => u.email?.toLowerCase() === email.trim().toLowerCase());

      if (!user) {
        setError(t('login.noAccount'));
        setIsLoading(false);
        return;
      }

      const expectedPassword = DEMO_PASSWORDS[user.id] || 'password123';
      if (password !== expectedPassword) {
        setError(t('login.wrongPassword'));
        setIsLoading(false);
        return;
      }

      onLogin(user);
      setIsLoading(false);
    }, 600);
  };

  const handleMicrosoftLogin = async () => {
    setError('');
    setIsMicrosoftLoading(true);
    try {
      const result = await loginWithPopup();
      const authUser = result.user;

      const employeeRows = await fetchCrdfdEmployees();
      const employees = normalizeEmployeeProfiles(employeeRows);
      const loginIdentifiers = [authUser.email || '', authUser.username || ''];
      const access = resolveLoginAccess(loginIdentifiers, employees);

      if (!access.allowed) {
        setError('Tài khoản không thuộc phạm vi truy cập ứng dụng.');
        return;
      }

      if (access.mode === APP_MODE.dual) {
        setDualRoleUser({ authUser, employee: access.employee });
        return;
      }

      if (access.mode === APP_MODE.denied) {
        setError('Tài khoản không thuộc phạm vi truy cập ứng dụng.');
        return;
      }

      onLogin(buildUserFromMode(authUser, access.employee, access.mode));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Dang nhap Microsoft that bai.';
      setError(message);
    } finally {
      setIsMicrosoftLoading(false);
    }
  };

  const handleDualRoleSelect = (role: 'SUP' | 'SALE') => {
    if (!dualRoleUser) return;

    const selectedMode = role === 'SUP' ? APP_MODE.supervisor : APP_MODE.sale;
    const user = buildUserFromMode(dualRoleUser.authUser, dualRoleUser.employee, selectedMode, role);

    setDualRoleUser(null);
    onLogin(user);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-[#3492ab]/5 p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2 mb-10">
          <div className="relative w-24 h-24">
            <img src="/wecare-logo.png" alt="WeCare Logo" className="w-full h-full object-contain drop-shadow-md" />
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100/50">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800">{t('login.welcome')}</h2>
            <p className="text-sm text-gray-500 mt-1">{t('login.subtitle')}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <button
              type="button"
              onClick={handleMicrosoftLogin}
              disabled={isMicrosoftLoading || isLoading}
              className="w-full bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold shadow-sm hover:bg-gray-50 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isMicrosoftLoading ? (
                <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
              ) : (
                <>
                  <span className="text-[#00A4EF]">M</span>
                  Dang nhap Microsoft
                </>
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">or</span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">{t('login.email')}</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder={t('login.emailPlaceholder')}
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:ring-2 focus:ring-[#3492ab]/30 focus:border-[#3492ab] outline-none text-gray-700 font-medium transition-all placeholder:text-gray-300"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">{t('login.password')}</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-11 pr-12 py-3.5 border border-gray-200 rounded-xl bg-gray-50/50 focus:ring-2 focus:ring-[#3492ab]/30 focus:border-[#3492ab] outline-none text-gray-700 font-medium transition-all placeholder:text-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl border border-red-100 font-medium">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#3492ab] text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-[#267185] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                t('login.signIn')
              )}
            </button>
          </form>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 bg-white/80 backdrop-blur rounded-2xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-500 mb-2 text-center uppercase tracking-wider">{t('login.demoCredentials')}</p>
          <div className="space-y-1.5 text-xs text-gray-500">
            <div className="flex justify-between items-center px-2 py-1 rounded-lg hover:bg-gray-50">
              <span className="font-medium text-gray-700">Sale A</span>
              <span className="font-mono text-[#3492ab]">vana@company.com</span>
            </div>
            <div className="flex justify-between items-center px-2 py-1 rounded-lg hover:bg-gray-50">
              <span className="font-medium text-gray-700">Sale B</span>
              <span className="font-mono text-[#3492ab]">thib@company.com</span>
            </div>
            <div className="flex justify-between items-center px-2 py-1 rounded-lg hover:bg-gray-50">
              <span className="font-medium text-gray-700">Supervisor</span>
              <span className="font-mono text-[#3492ab]">sup.le@company.com</span>
            </div>
            <p className="text-center text-gray-400 mt-1">Password: <span className="font-mono text-gray-600">password123</span></p>
          </div>
        </div>
      </div>

      {dualRoleUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl border border-gray-100">
            <h3 className="text-base font-bold text-gray-800">Chon vai tro dang nhap</h3>
            <p className="text-xs text-gray-500 mt-1">{dualRoleUser.authUser.email || dualRoleUser.authUser.username}</p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => handleDualRoleSelect('SUP')}
                className="w-full py-3 rounded-xl bg-[#3492ab] text-white font-semibold hover:bg-[#267185] transition-colors"
              >
                Dang nhap vai tro Supervisor
              </button>
              <button
                type="button"
                onClick={() => handleDualRoleSelect('SALE')}
                className="w-full py-3 rounded-xl bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 transition-colors"
              >
                Dang nhap vai tro Sale
              </button>
              <button
                type="button"
                onClick={() => setDualRoleUser(null)}
                className="w-full py-2 text-xs text-gray-500 hover:text-gray-700"
              >
                Huy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
