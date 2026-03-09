import React, { useEffect, useMemo, useState } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { distanceMeters, text, todayVNDate } from '../../utils';
import { Users, ChevronRight, Clock, CheckCircle, LayoutGrid, MapPin } from 'lucide-react';
import { useI18n } from '../../i18nContext';
import CustomerVisitDetail from '../Sale/CustomerVisitDetail';

type Tab = 'ALL' | 'VISITED' | 'PENDING';
type LatLng = { lat: number; lng: number };

const DISTRICT_COORDS: Record<string, LatLng> = {
  NhaTrang: { lat: 12.2388, lng: 109.1967 },
  CamRanh: { lat: 11.9214, lng: 109.1591 },
  NinhHoa: { lat: 12.5020, lng: 109.1221 },
  QuyNhon: { lat: 13.7820, lng: 109.2197 },
  AnNhon: { lat: 13.8874, lng: 109.1129 },
  PhuCat: { lat: 13.8568, lng: 109.0839 },
};

function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

function mapLink(dest: LatLng, origin?: LatLng | null): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
  return origin ? `${base}&origin=${origin.lat},${origin.lng}` : base;
}

export default function SupToday({ user }: { user: User }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>('ALL');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [deviceLoc, setDeviceLoc] = useState<LatLng | null>(null);

  const today = todayVNDate();

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setDeviceLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setDeviceLoc(null);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const todaySupPlans = useMemo(() => {
    return (db as any).getSupPlans().filter((p: any) => p.date === today);
  }, [today]);

  const allCustomers = useMemo(() => {
    const list: any[] = [];
    todaySupPlans.forEach((sp: any) => {
      sp.sale_ids.forEach((sid: string) => {
        const salePlan = db.visitPlans.find((vp) => vp.sale_id === sid && vp.plan_date === today);
        if (!salePlan) return;

        const lines = db.getPlanLines(salePlan.id);
        lines.forEach((line) => {
          const visits = db.getVisitsByCustomer(sid, line.customer_id);
          const isVisited = visits.some((v) => v.checkin_time.startsWith(today));
          const customer = db.getCustomerById(line.customer_id);
          const districtKey = normalizeKey(customer?.district || '');
          const base = DISTRICT_COORDS[districtKey] || { lat: 10.762622, lng: 106.660172 };
          const hash = Array.from(line.customer_id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
          const lat = base.lat + ((hash % 13) - 6) * 0.00012;
          const lng = base.lng + ((hash % 17) - 8) * 0.00012;
          const distanceM = deviceLoc ? Math.round(distanceMeters(deviceLoc.lat, deviceLoc.lng, lat, lng)) : null;

          list.push({
            ...line,
            saleId: sid,
            saleName: db.getUsers().find((u) => u.id === sid)?.name,
            isVisited,
            lat,
            lng,
            distanceM,
          });
        });
      });
    });

    return Array.from(new Map(list.map((item) => [item.customer_id, item])).values());
  }, [todaySupPlans, today, deviceLoc]);

  const filteredCustomers = useMemo(() => {
    const base =
      activeTab === 'VISITED'
        ? allCustomers.filter((c) => c.isVisited)
        : activeTab === 'PENDING'
          ? allCustomers.filter((c) => !c.isVisited)
          : [...allCustomers];

    return [...base].sort((a, b) => {
      if (a.distanceM === null && b.distanceM === null) return 0;
      if (a.distanceM === null) return 1;
      if (b.distanceM === null) return -1;
      return a.distanceM - b.distanceM;
    });
  }, [allCustomers, activeTab]);

  if (selectedCustomerId) {
    return (
      <CustomerVisitDetail
        user={user}
        customerId={selectedCustomerId}
        onBack={() => setSelectedCustomerId(null)}
      />
    );
  }

  const visitedCount = allCustomers.filter((c) => c.isVisited).length;
  const pendingCount = allCustomers.filter((c) => !c.isVisited).length;

  return (
    <div className="space-y-4 pb-20">
      <div className="px-1 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">{t('today.title')}</h2>
        <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
          <LayoutGrid size={20} />
        </div>
      </div>

      <div className="flex bg-gray-100 p-1 rounded-2xl mx-1">
        {(['ALL', 'VISITED', 'PENDING'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all ${activeTab === tab ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            {tab === 'ALL' ? t('today.all') : tab === 'VISITED' ? t('today.visited') : t('today.pending')}
            <span className="ml-1 opacity-60">({tab === 'ALL' ? allCustomers.length : tab === 'VISITED' ? visitedCount : pendingCount})</span>
          </button>
        ))}
      </div>

      <div className="space-y-3 pt-1">
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-100 mx-1">
            <Clock size={32} className="mx-auto text-gray-200 mb-2" />
            <p className="text-xs text-gray-400 italic font-medium">{t('today.noCustomers')}</p>
          </div>
        ) : (
          filteredCustomers.map((customer, idx) => (
            <div
              key={`${customer.customer_id}-${idx}`}
              onClick={() => setSelectedCustomerId(customer.customer_id)}
              className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 mx-1 flex items-center justify-between hover:bg-purple-50 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${customer.isVisited ? 'bg-green-50 text-green-600' : 'bg-purple-50 text-purple-600 group-hover:bg-white'}`}>
                  {customer.isVisited ? <CheckCircle size={24} /> : <Clock size={24} />}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{text(customer.customer_name_snapshot)}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-tight">
                    <span className="text-purple-600">{text(customer.saleName)}</span>
                    <span className="opacity-30">•</span>
                    <span className="truncate max-w-[120px]">{text(customer.customer_address_snapshot)}</span>
                  </div>
                  <a
                    href={mapLink({ lat: customer.lat, lng: customer.lng }, deviceLoc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[10px] text-blue-600 underline mt-1"
                  >
                    <MapPin size={10} />
                    GPS: {customer.lat.toFixed(6)}, {customer.lng.toFixed(6)}
                    {customer.distanceM !== null && <> | Cách: {customer.distanceM >= 1000 ? `${(customer.distanceM / 1000).toFixed(2)}km` : `${customer.distanceM}m`}</>}
                  </a>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-purple-400 transition-colors" />
            </div>
          ))
        )}
      </div>

      <div className="mx-1 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
        <div className="text-blue-500 mt-0.5"><Users size={16} /></div>
        <p className="text-[10px] text-blue-600 font-medium leading-relaxed">{t('supToday.helper')}</p>
      </div>
    </div>
  );
}
