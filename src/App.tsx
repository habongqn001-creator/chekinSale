import React, { Suspense, lazy, useEffect, useState } from 'react';
import { User } from './types';
import { Lang } from './i18n';
import { db } from './data';
import { ErrorBoundary } from './components/ErrorBoundary';
import { I18nProvider } from './i18nContext';

const LoginScreen = lazy(() => import('./components/LoginScreen'));
const SaleShell = lazy(() => import('./components/Sale/SaleShell'));
const SupShell = lazy(() => import('./components/Sup/SupShell'));

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [appLang, setAppLang] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('app_lang');
      if (saved === 'VI' || saved === 'EN') {
        return saved;
      }
    }
    return 'VI';
  });

  const handleLogin = (nextUser: User) => {
    setUser(nextUser);
    const userLang = db.getUserSettings(nextUser.id).language;
    setAppLang(userLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('app_lang', userLang);
    }
  };

  const handleLangChange = (nextLang: Lang) => {
    setAppLang(nextLang);
    if (user) {
      db.setUserLanguage(user.id, nextLang);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('app_lang', appLang);
      document.documentElement.lang = appLang === 'VI' ? 'vi' : 'en';
    }
  }, [appLang]);

  return (
    <ErrorBoundary>
      <I18nProvider lang={appLang} onLangChange={handleLangChange}>
        <Suspense fallback={null}>
          {!user ? (
            <LoginScreen onLogin={handleLogin} />
          ) : user.role === 'SALE' ? (
            <SaleShell user={user} onLogout={() => setUser(null)} />
          ) : (
            <SupShell user={user} onLogout={() => setUser(null)} />
          )}
        </Suspense>
      </I18nProvider>
    </ErrorBoundary>
  );
}
