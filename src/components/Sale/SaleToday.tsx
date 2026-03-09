import React, { useState, useMemo, useEffect } from 'react';
import { User } from '../../types';
import { db } from '../../data';
import { distanceMeters, text, todayVNDate } from '../../utils';
import {
  ChevronRight,
  Clock,
  CheckCircle,
  LayoutGrid,
  MapPin
} from 'lucide-react';
import CustomerVisitDetail from './CustomerVisitDetail';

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

export default function SaleToday({ user }: { user: User }) {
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

  // 1. Get Sale's plan for today
  const planLines = useMemo(() => {
    const salePlan = db.visitPlans.find(vp => vp.sale_id === user.id && vp.plan_date === today);
    if (!salePlan) return [];

    return db.getPlanLines(salePlan.id).map(l => {
      const visits = db.getVisitsByCustomer(user.id, l.customer_id);
      const isVisited = visits.some(v => v.checkin_time.startsWith(today));
      const customer = db.getCustomerById(l.customer_id);
      const districtKey = normalizeKey(customer?.district || '');
      const base = DISTRICT_COORDS[districtKey] || { lat: 10.762622, lng: 106.660172 };
      const hash = Array.from(l.customer_id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const lat = base.lat + ((hash % 13) - 6) * 0.00012;
      const lng = base.lng + ((hash % 17) - 8) * 0.00012;
      const distanceM = deviceLoc ? Math.round(distanceMeters(deviceLoc.lat, deviceLoc.lng, lat, lng)) : null;
      return { ...l, isVisited, lat, lng, distanceM };
    });
  }, [user.id, today, deviceLoc]);

  // 2. Filter by tab
  const filteredLines = useMemo(() => {
    const base =
      activeTab === 'VISITED'
        ? planLines.filter((l) => l.isVisited)
        : activeTab === 'PENDING'
          ? planLines.filter((l) => !l.isVisited)
          : [...planLines];

    return [...base].sort((a, b) => {
      if (a.distanceM === null && b.distanceM === null) return 0;
      if (a.distanceM === null) return 1;
      if (b.distanceM === null) return -1;
      return a.distanceM - b.distanceM;
    });
  }, [planLines, activeTab]);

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
      <div className="px-1 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Lộ trình hôm nay</h2>
        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
          <LayoutGrid size={20} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-2xl mx-1">
        {(['ALL', 'VISITED', 'PENDING'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`flex-1 py-2.5 rounded-xl text-[11px] font-bold transition-all ${activeTab === t
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            {t === 'ALL' ? 'Tất cả' : t === 'VISITED' ? 'Đã viếng thăm' : 'Chưa viếng thăm'}
            <span className="ml-1 opacity-60">
              ({t === 'ALL' ? planLines.length : t === 'VISITED' ? planLines.filter(l => l.isVisited).length : planLines.filter(l => !l.isVisited).length})
            </span>
          </button>
        ))}
      </div>

      {/* Customer List */}
      <div className="space-y-3 pt-1">
        {filteredLines.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-100 mx-1">
            <Clock size={32} className="mx-auto text-gray-200 mb-2" />
            <p className="text-xs text-gray-400 italic font-medium">Không tìm thấy khách hàng nào</p>
          </div>
        ) : (
          filteredLines.map((l, idx) => (
            <div
              key={`${l.customer_id}-${idx}`}
              onClick={() => setSelectedCustomerId(l.customer_id)}
              className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 mx-1 flex items-center justify-between hover:bg-blue-50 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${l.isVisited ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600 group-hover:bg-white'
                  }`}>
                  {l.isVisited ? <CheckCircle size={24} /> : <Clock size={24} />}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{text(l.customer_name_snapshot)}</h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-tight">
                    <MapPin size={10} className="text-blue-400" />
                    <span className="truncate max-w-[150px]">{text(l.customer_address_snapshot)}</span>
                  </div>
                  <a
                    href={mapLink({ lat: l.lat, lng: l.lng }, deviceLoc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[10px] text-blue-600 underline mt-1"
                  >
                    <MapPin size={10} />
                    GPS: {l.lat.toFixed(6)}, {l.lng.toFixed(6)}
                    {l.distanceM !== null && <> | Cách: {l.distanceM >= 1000 ? `${(l.distanceM / 1000).toFixed(2)}km` : `${l.distanceM}m`}</>}
                  </a>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-400 transition-colors" />
            </div>
          ))
        )}
      </div>

      {/* No Plan Helper */}
      {planLines.length === 0 && (
        <div className="mx-1 p-4 bg-orange-50/50 rounded-2xl border border-orange-100 flex gap-3">
          <div className="text-orange-500 mt-0.5"><Clock size={16} /></div>
          <p className="text-[10px] text-orange-600 font-medium leading-relaxed">
            Bạn chưa có kế hoạch viếng thăm được duyệt cho ngày hôm nay. Vui lòng kiểm tra lại trong tab Kế hoạch.
          </p>
        </div>
      )}
    </div>
  );
}
