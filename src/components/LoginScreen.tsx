import React from 'react';
import { User } from '../types';
import { db } from '../data';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const users = db.getUsers();
  const [selectedId, setSelectedId] = React.useState(users[0].id);

  const handleLogin = () => {
    const user = users.find(u => u.id === selectedId);
    if (user) {
      onLogin(user);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Sales App Demo</h1>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select User Role</label>
          <select 
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role}) - {u.provinces.join(', ')}
              </option>
            ))}
          </select>
        </div>

        <button 
          onClick={handleLogin}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Login
        </button>
        
        <div className="mt-6 text-xs text-gray-500 text-center">
          <p>Demo Credentials:</p>
          <p>SaleA (KhanhHoa) - SaleB (BinhDinh)</p>
          <p>Sup1 (Both)</p>
        </div>
      </div>
    </div>
  );
}
