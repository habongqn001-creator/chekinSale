import React, { useState } from 'react';
import { User } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import LoginScreen from './components/LoginScreen';
import SaleShell from './components/Sale/SaleShell';
import SupShell from './components/Sup/SupShell';

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return (
      <ErrorBoundary>
        <LoginScreen onLogin={setUser} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      {user.role === 'SALE' ? (
        <SaleShell user={user} onLogout={() => setUser(null)} />
      ) : (
        <SupShell user={user} onLogout={() => setUser(null)} />
      )}
    </ErrorBoundary>
  );
}
