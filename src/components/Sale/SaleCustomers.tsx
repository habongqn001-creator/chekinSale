import React, { useState } from 'react';
import { User, Customer } from '../../types';
import { db } from '../../data';
import { text, normalizeTier } from '../../utils';
import { Plus, X, Phone, MapPin } from 'lucide-react';
import CustomerVisitDetail from './CustomerVisitDetail';

export default function SaleCustomers({ user }: { user: User }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    province: user.role === 'SALE' ? user.provinces[0] : '',
    district: '',
    address: '',
    tier: 'New',
    transaction_status: 'Mới'
  });

  const customers = db.getVisibleCustomers(user);

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.name || !newCustomer.phone) {
      alert("Name and Phone are required");
      return;
    }

    const customer: Customer = {
      id: `c_${Date.now()}`,
      name: newCustomer.name!,
      phone: newCustomer.phone!,
      province: newCustomer.province || (user.role === 'SALE' ? user.provinces[0] : 'Unknown'),
      district: newCustomer.district || '',
      address: newCustomer.address || '',
      tier: newCustomer.tier || 'New',
      transaction_status: newCustomer.transaction_status as any || 'Mới',
      care_status: 'Active',
      status: 'Active',
      owner_sale_id: user.id,
      current_ar_debt: 0
    };

    db.addCustomer(customer);
    setIsAddModalOpen(false);
    setNewCustomer({
      name: '',
      phone: '',
      province: user.role === 'SALE' ? user.provinces[0] : '',
      district: '',
      address: '',
      tier: 'New',
      transaction_status: 'Mới'
    });
  };

  if (selectedCustomerId) {
    return (
      <CustomerVisitDetail 
        user={user} 
        customerId={selectedCustomerId} 
        onBack={() => setSelectedCustomerId(null)} 
      />
    );
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-xl font-bold text-gray-800">Customers</h2>
        {user.role === 'SALE' && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="p-2 bg-blue-600 text-white rounded-full shadow-md active:scale-95 transition-transform"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      <div className="space-y-3">
        {customers.map(c => {
          const isInactive = c.transaction_status === 'Ngừng giao dịch';
          return (
            <div 
              key={c.id} 
              onClick={() => setSelectedCustomerId(c.id)}
              className={`bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer active:bg-gray-50 transition-colors ${isInactive ? 'opacity-60 grayscale-[0.5]' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-800 text-base">{text(c.name)}</h3>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100`}>
                    {text(normalizeTier(c.tier))}
                  </span>
                  <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${
                    c.transaction_status === 'Đang giao dịch' ? 'bg-green-50 text-green-700 border-green-100' : 
                    c.transaction_status === 'Mới' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                    'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {text(c.transaction_status)}
                  </span>
                </div>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Phone size={12} className="text-gray-400" />
                  <span>{text(c.phone)}</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-gray-500">
                  <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{text(c.address)}, {text(c.district)}, {text(c.province)}</span>
                </div>
              </div>
            </div>
          );
        })}
        {customers.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p>No customers found.</p>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
              <h3 className="font-bold">Add Customer (Demo)</h3>
              <button onClick={() => setIsAddModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddCustomer} className="p-4 space-y-3 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Name *</label>
                <input 
                  required
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Customer Name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Phone *</label>
                <input 
                  required
                  value={newCustomer.phone}
                  onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Phone Number"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Province</label>
                <input 
                  disabled={user.role === 'SALE'}
                  value={newCustomer.province}
                  onChange={e => setNewCustomer({...newCustomer, province: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
                  placeholder="Province"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">District</label>
                <input 
                  value={newCustomer.district}
                  onChange={e => setNewCustomer({...newCustomer, district: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="District"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Address</label>
                <input 
                  value={newCustomer.address}
                  onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Full Address"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tier</label>
                  <select 
                    value={newCustomer.tier}
                    onChange={e => setNewCustomer({...newCustomer, tier: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    {['Diamond', 'Platinum', 'Gold', 'Silver', 'Regular', 'New'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Status</label>
                  <select 
                    value={newCustomer.transaction_status}
                    onChange={e => setNewCustomer({...newCustomer, transaction_status: e.target.value as any})}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                  >
                    <option value="Đang giao dịch">Đang giao dịch</option>
                    <option value="Ngừng giao dịch">Ngừng giao dịch</option>
                    <option value="Mới">Mới</option>
                  </select>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-colors mt-2"
              >
                Save Customer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
