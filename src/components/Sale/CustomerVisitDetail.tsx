import React, { useState, useEffect } from 'react';
import { User, Customer, Visit, Task, Product, CartItem, OrderRequest, OrderRequestLine } from '../../types';
import { db } from '../../data';
import { text, normalizeTier, formatCurrency, todayVNDate, distanceMeters, addDays, formatDateVN, formatDateTimeVN } from '../../utils';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import type { VisitStatusChoice } from '../../types/visit';
import {
  completeVisit as completeVisitInDataverse,
  fetchVisitStatusChoices,
  startVisit as startVisitInDataverse,
  updateVisitStatus as updateVisitStatusInDataverse,
} from '../../services/visitService';
import {
  ArrowLeft,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  ShoppingCart,
  Search,
  Tag,
  FileText,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  History,
  ShoppingBag,
  Package,
  ClipboardList,
  Receipt,
  Gift,
  Lightbulb,
  Ticket,
  Wallet
} from 'lucide-react';

const TABS = [
  { id: 'VISIT', label: 'VISIT', iconKey: 'location' },
  { id: 'TASK', label: 'TASK', iconKey: 'checklist' },
  { id: 'PRODUCT', label: 'PROD', iconKey: 'box' },
  { id: 'ORDER', label: 'ORDER', iconKey: 'cart' },
  { id: 'HISTORY', label: 'HISTORY', iconKey: 'clock' },
  { id: 'PURCHASES', label: 'BUY', iconKey: 'receipt' },
  { id: 'REWARDS', label: 'REWARD', iconKey: 'gift' },
  { id: 'SUGGEST', label: 'SUGG', iconKey: 'lightbulb' },
  { id: 'PROMOTION', label: 'PROMO', iconKey: 'ticket' },
  { id: 'DEBT', label: 'DEBT', iconKey: 'wallet' },
] as const;

type Tab = typeof TABS[number]['id'];

const getIcon = (key: string) => {
  switch (key) {
    case 'location': return <MapPin size={18} />;
    case 'checklist': return <ClipboardList size={18} />;
    case 'box': return <Package size={18} />;
    case 'cart': return <ShoppingCart size={18} />;
    case 'clock': return <Clock size={18} />;
    case 'receipt': return <Receipt size={18} />;
    case 'gift': return <Gift size={18} />;
    case 'lightbulb': return <Lightbulb size={18} />;
    case 'ticket': return <Ticket size={18} />;
    case 'wallet': return <Wallet size={18} />;
    default: return <MapPin size={18} />;
  }
};

interface Props {
  user: User;
  customerId: string;
  onBack: () => void;
}

function toTelHref(phone?: string): string {
  if (!phone) return '';
  const cleaned = String(phone).replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

function toZaloHref(phone?: string): string {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  return digits ? `https://zalo.me/${digits}` : '';
}

function normalizeLooseText(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function isNoMeetStatusLabel(value: string): boolean {
  const normalized = normalizeLooseText(value);
  return normalized.includes('chua gap') || normalized.includes('khong gap') || normalized.includes('no meet');
}

export default function CustomerVisitDetail({ user, customerId, onBack }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('VISIT');
  const [customer, setCustomer] = useState<Customer | undefined>(undefined);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);
  const [isTabsExpanded, setIsTabsExpanded] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState<{
    phone: string;
    address: string;
    transaction_status: 'Đang giao dịch' | 'Ngừng giao dịch' | 'Mới' | '';
  }>({
    phone: '',
    address: '',
    transaction_status: ''
  });

  useEffect(() => {
    const c = db.getCustomerById(customerId);
    if (c) {
      setCustomer(c);
      setProfileFormData({
        phone: c.phone || '',
        address: c.address || '',
        transaction_status: c.transaction_status || ''
      });
    }
  }, [customerId, refreshTrigger]);

  if (!customer) return <div className="p-4">Customer not found</div>;

  const refresh = () => setRefreshTrigger(prev => prev + 1);

  const handleSaveProfile = () => {
    const updated = { ...customer, ...profileFormData } as Customer;
    db.updateCustomer(updated);
    setIsEditingProfile(false);
    refresh();
  };

  const isSale = user.role === 'SALE';
  const dataSaleId = user.role === 'SUP' ? customer.owner_sale_id : user.id;

  // Computed info for sticky header
  const visitsToday = db.getVisitsByCustomer(dataSaleId, customerId).filter(v => v.checkin_time.startsWith(todayVNDate())).length;
  const openTasks = db.getTasksByCustomer(dataSaleId, customerId).filter(t => t.status === 'Open' || t.status === 'Đang xử lý').length;

  return (
    <div className="flex flex-col h-[calc(100vh-60px)] bg-gray-100 w-full box-border overflow-hidden"> {/* Subtract bottom nav height approx */}
      {/* 1) Customer Info Panel (Top 1/3) */}
      <div className="bg-white shadow-sm z-10 flex-shrink-0 p-3 border-b border-gray-200 transition-all duration-200 w-full box-border">
        <div className="flex items-start gap-3">
          <button onClick={onBack} className="mt-1 p-1 hover:bg-gray-100 rounded-full">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div className="flex-1 pr-2">
                <h2 className="text-lg font-bold text-gray-900 leading-tight">{text(customer.name)}</h2>
                {!isHeaderExpanded && (
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {text(customer.address)}, {text(customer.district)}, {text(customer.province)}
                  </p>
                )}
              </div>
              <button
                onClick={() => setIsHeaderExpanded(!isHeaderExpanded)}
                className="p-1 hover:bg-gray-100 rounded-full min-w-[36px] min-h-[36px] flex items-center justify-center flex-shrink-0"
              >
                {isHeaderExpanded ? <ChevronUp size={24} className="text-gray-500" /> : <ChevronDown size={24} className="text-gray-500" />}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-2 items-center">
              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold uppercase rounded-full">
                {text(normalizeTier(customer.tier))}
              </span>
              {isHeaderExpanded && customer.transaction_status && (
                <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${customer.transaction_status === 'Đang giao dịch' ? 'bg-green-50 text-green-700 border-green-100' :
                  customer.transaction_status === 'Mới' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                    'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                  {text(customer.transaction_status)}
                </span>
              )}
            </div>

            {!isHeaderExpanded && (
              <div className="mt-2 space-y-2 animate-in fade-in duration-200">
                {customer.phone && (
                  <p className="text-xs text-gray-600">
                    Phone:{' '}
                    <a href={toTelHref(customer.phone)} className="text-blue-600 underline">
                      {text(customer.phone)}
                    </a>
                    <a
                      href={toZaloHref(customer.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 ml-2 text-sky-600"
                    >
                      <MessageCircle size={12} />
                      Zalo
                    </a>
                  </p>
                )}

                <div className="flex justify-between items-end">
                  <p className="text-xs text-gray-400 max-w-[60%]">
                    Address: {text(customer.address)}, {text(customer.district)}, {text(customer.province)}
                  </p>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500">Tổng công nợ hiện tại</p>
                    <p className="text-sm font-bold text-red-600">{formatCurrency(customer.current_ar_debt || 0)}</p>
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <span className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-600">
                    Visits today: <b>{text(visitsToday)}</b>
                  </span>
                  <span className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-600">
                    Open tasks: <b>{text(openTasks)}</b>
                  </span>
                </div>
              </div>
            )}

            {isHeaderExpanded && (
              <div className="mt-2 space-y-2 animate-in fade-in duration-200">
                <div className="mt-4 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-gray-800 text-sm">Thông tin chi tiết</h3>
                    {isSale && (
                      <button
                        onClick={() => isEditingProfile ? handleSaveProfile() : setIsEditingProfile(true)}
                        className="text-[10px] font-bold text-blue-600 px-2 py-1 bg-blue-50 rounded border border-blue-100"
                      >
                        {isEditingProfile ? 'Lưu' : 'Chỉnh sửa'}
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {isEditingProfile ? (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Số điện thoại</label>
                          <input
                            value={profileFormData.phone}
                            onChange={e => setProfileFormData({ ...profileFormData, phone: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Địa chỉ</label>
                          <input
                            value={profileFormData.address}
                            onChange={e => setProfileFormData({ ...profileFormData, address: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Trạng thái giao dịch</label>
                          <select
                            value={profileFormData.transaction_status}
                            onChange={e => setProfileFormData({ ...profileFormData, transaction_status: e.target.value as any })}
                            className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                          >
                            <option value="Đang giao dịch">Đang giao dịch</option>
                            <option value="Ngừng giao dịch">Ngừng giao dịch</option>
                            <option value="Mới">Mới</option>
                          </select>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Tên khách hàng</p>
                          <p className="text-xs text-gray-800">{text(customer.name)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Số điện thoại</p>
                          <p className="text-xs text-gray-800">
                            {customer.phone ? (
                              <span className="inline-flex items-center gap-2">
                                <a href={toTelHref(customer.phone)} className="text-blue-600 underline">
                                  {text(customer.phone)}
                                </a>
                                <a
                                  href={toZaloHref(customer.phone)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-sky-600"
                                >
                                  <MessageCircle size={12} />
                                  Zalo
                                </a>
                              </span>
                            ) : (
                              text(customer.phone)
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Địa chỉ</p>
                          <p className="text-xs text-gray-800">{text(customer.address)}, {text(customer.district)}, {text(customer.province)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Trạng thái giao dịch</p>
                          <p className="text-xs text-gray-800">{text(customer.transaction_status)}</p>
                        </div>

                        {/* Rewards Section */}
                        <div className="pt-3 border-t border-gray-200 mt-1">
                          <p className="text-[10px] font-bold text-purple-600 uppercase mb-2">Rewards Kỳ Sau: <span className="text-gray-900 border-b border-purple-200">{text(normalizeTier(customer.reward_next_period || ''))}</span></p>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-white p-2 rounded-lg border border-gray-100">
                              <p className="text-[8px] text-gray-400 uppercase font-black leading-none mb-1">Doanh số</p>
                              <p className="text-[10px] font-bold text-gray-700 truncate">{formatCurrency(customer.quarterly_revenue || 0)}</p>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-gray-100 text-center">
                              <p className="text-[8px] text-gray-400 uppercase font-black leading-none mb-1">Số Đơn</p>
                              <p className="text-[10px] font-bold text-gray-700">{customer.order_count_quarter || 0}</p>
                            </div>
                            <div className="bg-white p-2 rounded-lg border border-gray-100 text-center">
                              <p className="text-[8px] text-gray-400 uppercase font-black leading-none mb-1">Số Nhóm SP</p>
                              <p className="text-[10px] font-bold text-gray-700">{customer.product_group_count || 0}</p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2) TabsFrame (Collapsible) */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0 w-full box-border shadow-sm z-10">
        {!isTabsExpanded ? (
          <div
            className="flex items-center justify-between px-4 h-[40px] cursor-pointer"
            onClick={() => setIsTabsExpanded(true)}
          >
            <span className="text-xs font-bold text-gray-500 uppercase">Tabs</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-blue-600">{TABS.find(t => t.id === activeTab)?.label}</span>
              <ChevronDown size={20} className="text-gray-400" />
            </div>
          </div>
        ) : (
          <div className="p-1.5">
            <div className="flex justify-between items-center px-2 pb-1.5 mb-1.5 border-b border-gray-100">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Công cụ</span>
              <button
                onClick={() => setIsTabsExpanded(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <ChevronUp size={18} className="text-gray-400" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5 w-full box-border">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex flex-col items-center justify-center h-[44px] rounded relative transition-colors ${activeTab === t.id
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:bg-gray-50'
                    }`}
                >
                  <div className="mb-0.5">
                    {getIcon(t.iconKey)}
                  </div>
                  <span className={`text-[9px] tracking-tight truncate w-full text-center px-0.5 ${activeTab === t.id ? 'font-bold' : 'font-medium'}`}>
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3) Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto bg-gray-100 flex flex-col relative w-full box-border">
        <div className="flex-1 bg-white p-3 pb-[76px] w-full box-border">
          {activeTab === 'VISIT' && <VisitTab user={user} customer={customer} dataSaleId={dataSaleId} onUpdate={refresh} />}
          {activeTab === 'TASK' && <TaskTab user={user} customer={customer} dataSaleId={dataSaleId} onUpdate={refresh} />}
          {activeTab === 'PRODUCT' && <ProductTab user={user} customer={customer} dataSaleId={dataSaleId} />}
          {activeTab === 'ORDER' && <OrderTab user={user} customer={customer} dataSaleId={dataSaleId} />}
          {activeTab === 'HISTORY' && <HistoryTab user={user} customer={customer} dataSaleId={dataSaleId} />}
          {activeTab === 'PURCHASES' && <PurchasesTab user={user} customer={customer} dataSaleId={dataSaleId} />}
          {activeTab === 'REWARDS' && <RewardsTab user={user} customer={customer} />}
          {activeTab === 'SUGGEST' && <SuggestTab user={user} customer={customer} dataSaleId={dataSaleId} />}
          {activeTab === 'PROMOTION' && <PromotionTab user={user} customer={customer} />}
          {activeTab === 'DEBT' && <DebtTab user={user} customer={customer} />}
        </div>
      </div>
    </div>
  );
}

// --- TAB A: VISIT ---

function VisitTab({ user, customer, dataSaleId, onUpdate }: { user: User, customer: Customer, dataSaleId: string, onUpdate: () => void }) {
  // Find active visit for today
  const todayVisits = db.getVisitsByCustomer(dataSaleId, customer.id).filter(v => v.checkin_time.startsWith(todayVNDate()));
  // Assume last one is current
  const currentVisit = todayVisits.length > 0 ? todayVisits[todayVisits.length - 1] : null;

  const [visit, setVisit] = useState<Visit | null>(currentVisit);
  const [mockMode, setMockMode] = useState<'INSIDE' | 'OUTSIDE'>('INSIDE');
  const [currentDist, setCurrentDist] = useState(0);
  const [deviceLoc, setDeviceLoc] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [geoSource, setGeoSource] = useState<'device' | 'mock'>('mock');
  const [geoError, setGeoError] = useState('');
  const [photoModalOpen, setPhotoModalOpen] = useState<'CHECKIN' | 'CHECKOUT' | null>(null);
  const [statusDetail, setStatusDetail] = useState<string>(visit?.visit_status_detail || '');
  const [selectedStatusValue, setSelectedStatusValue] = useState<number | null>(null);
  const [statusChoices, setStatusChoices] = useState<VisitStatusChoice[]>([]);
  const [statusChoicesError, setStatusChoicesError] = useState('');
  const [isLoadingStatusChoices, setIsLoadingStatusChoices] = useState(false);
  const [isSubmittingVisit, setIsSubmittingVisit] = useState(false);

  const fallbackStatusChoices: VisitStatusChoice[] = Array.from(
    new Set(
      db.getVisitsBySale(dataSaleId)
        .map((item) => String(item.visit_status_detail || '').trim())
        .filter(Boolean),
    ),
  ).map((label, index) => ({
    value: -1 - index,
    label,
  }));
  const availableStatusChoices = statusChoices.length > 0 ? statusChoices : fallbackStatusChoices;

  // Mock customer location (fixed for demo)
  const customerLoc = { lat: 10.762622, lng: 106.660172 }; // Example HCMC

  // Mock location provider
  const getMockLocation = () => {
    if (mockMode === 'INSIDE') {
      // < 5m
      return { lat: customerLoc.lat + 0.00001, lng: customerLoc.lng + 0.00001, acc: 5 };
    } else {
      // > 50m
      return { lat: customerLoc.lat + 0.0005, lng: customerLoc.lng + 0.0005, acc: 15 };
    }
  };

  // Update distance from real device location, fallback to mock if unavailable.
  useEffect(() => {
    let watchId: number | null = null;
    let mockInterval: ReturnType<typeof setInterval> | null = null;
    let alive = true;

    const applyLocation = (loc: { lat: number; lng: number; acc: number }, source: 'device' | 'mock') => {
      if (!alive) return;
      setDeviceLoc(loc);
      setGeoSource(source);
      const d = Math.round(distanceMeters(loc.lat, loc.lng, customerLoc.lat, customerLoc.lng));
      // Smooth distance updates to reduce UI jitter on low-accuracy GPS.
      setCurrentDist((prev) => (prev > 0 ? Math.round(prev * 0.65 + d * 0.35) : d));
    };

    const startMock = () => {
      if (mockInterval) return;
      mockInterval = setInterval(() => {
        const loc = getMockLocation();
        applyLocation(loc, 'mock');
      }, 1000);
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setGeoError('');
          applyLocation(
            {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              acc: pos.coords.accuracy || 0,
            },
            'device'
          );
        },
        (err) => {
          setGeoError(err.message || 'Không thể lấy vị trí thiết bị.');
          startMock();
        },
        {
          enableHighAccuracy: true,
          maximumAge: 2000,
          timeout: 8000,
        }
      );
    } else {
      setGeoError('Thiết bị không hỗ trợ GPS.');
      startMock();
    }

    return () => {
      alive = false;
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (mockInterval) clearInterval(mockInterval);
    };
  }, [mockMode]);

  // Init visit if new
  useEffect(() => {
    if (!visit) {
      const newVisit: Visit = {
        id: `v_${Date.now()}`,
        sale_id: user.id,
        customer_id: customer.id,
        checkin_time: new Date().toISOString(), // Placeholder
        status: 'Pending',
        visit_stage: 'NEW'
      };
      setVisit(newVisit);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadStatusChoices = async () => {
      setIsLoadingStatusChoices(true);
      setStatusChoicesError('');
      try {
        const choices = await fetchVisitStatusChoices();
        if (!mounted) return;
        setStatusChoices(choices);
      } catch (error) {
        if (!mounted) return;
        const message = error instanceof Error ? error.message : 'Không thể tải trạng thái từ Dataverse.';
        setStatusChoicesError(message);
        setStatusChoices([]);
      } finally {
        if (mounted) {
          setIsLoadingStatusChoices(false);
        }
      }
    };

    loadStatusChoices();
    return () => {
      mounted = false;
    };
  }, []);

  if (!visit) return <div>Loading...</div>;

  const isCompleted = visit.visit_stage === 'COMPLETED';
  const hasValidGps = Boolean(deviceLoc) && geoSource === 'device';
  const canCheckIn = Boolean(visit.checkin_photo_url) && hasValidGps && currentDist <= 20 && !isSubmittingVisit;
  const elapsedMinutes = visit.checkin_time
    ? Math.max(0, (Date.now() - new Date(visit.checkin_time).getTime()) / 60000)
    : 0;
  const canCheckOutByTime = elapsedMinutes >= 15;
  const canCheckOut =
    Boolean(visit.checkout_photo_url) &&
    hasValidGps &&
    currentDist <= 20 &&
    canCheckOutByTime &&
    !isSubmittingVisit;

  // --- ACTIONS ---

  const handleCapture = (url: string) => {
    if (!visit) return;
    const type = photoModalOpen;
    setPhotoModalOpen(null);

    const updated = { ...visit };
    if (type === 'CHECKIN') updated.checkin_photo_url = url;
    if (type === 'CHECKOUT') updated.checkout_photo_url = url;

    setVisit(updated);
    if (visit.id.startsWith('v_')) {
      // Only save to DB if it's already a real visit or we are creating it now?
      // Actually, we should probably only save to DB when Check-in happens.
      // But for draft photo state, we keep in local state 'visit'.
    }
  };

  const handleCheckIn = async () => {
    if (!visit) return;
    if (!hasValidGps) return;
    if (currentDist > 20) return;
    if (!visit.checkin_photo_url) return;
    if (!deviceLoc) return;

    setIsSubmittingVisit(true);
    try {
      const loc = deviceLoc;
      const createdVisit = await startVisitInDataverse({
        checkinPhoto: visit.checkin_photo_url,
        checkinCoordinates: { lat: loc.lat, lng: loc.lng },
      });
      const updated: Visit = {
        ...visit,
        dataverse_visit_id: createdVisit.visitId || visit.dataverse_visit_id,
        checkin_time: new Date().toISOString(),
        checkin_lat: loc.lat,
        checkin_lng: loc.lng,
        checkin_distance_m: currentDist,
        checkin_accuracy_m: loc.acc,
        status: 'InProgress',
        visit_stage: 'CHECKED_IN'
      };

      if (db.getVisitsByCustomer(dataSaleId, customer.id).find(v => v.id === visit.id)) {
        db.updateVisit(updated);
      } else {
        db.addVisit(updated);
      }
      setVisit(updated);
      onUpdate();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể check-in lên Dataverse.';
      alert(message);
    } finally {
      setIsSubmittingVisit(false);
    }
  };

  const handleSelectStatus = (choice: VisitStatusChoice) => {
    if (!visit) return;
    setStatusDetail(choice.label);
    setSelectedStatusValue(choice.value);
  };

  const confirmStatus = async () => {
    if (!visit || !statusDetail) return;
    if (visit.dataverse_visit_id && (selectedStatusValue === null || selectedStatusValue < 0)) {
      alert('Không xác định được giá trị trạng thái từ Dataverse.');
      return;
    }

    setIsSubmittingVisit(true);
    try {
      if (visit.dataverse_visit_id && selectedStatusValue !== null) {
        await updateVisitStatusInDataverse({
          visitId: visit.dataverse_visit_id,
          statusValue: selectedStatusValue,
        });
      }
      const updated: Visit = {
        ...visit,
        visit_status_detail: statusDetail,
        visit_stage: 'STATUS_SELECTED'
      };
      setVisit(updated);
      db.updateVisit(updated);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể cập nhật trạng thái lên Dataverse.';
      alert(message);
    } finally {
      setIsSubmittingVisit(false);
    }
  };

  const handleCheckOut = async () => {
    if (!visit) return;
    if (!hasValidGps) return;
    if (currentDist > 20) return;
    if (!visit.checkout_photo_url) return;
    if (!statusDetail) return;
    if (!deviceLoc) return;

    if (!canCheckOutByTime) {
      alert("Timeline tối thiểu 15 phút. Hãy chờ đủ hoặc dùng +15’ demo.");
      return;
    }

    setIsSubmittingVisit(true);
    try {
      const loc = deviceLoc;
      if (visit.dataverse_visit_id) {
        await completeVisitInDataverse({
          visitId: visit.dataverse_visit_id,
          checkoutPhoto: visit.checkout_photo_url,
          checkoutCoordinates: { lat: loc.lat, lng: loc.lng },
        });
      }

      const now = new Date();
      const isNoMeet = isNoMeetStatusLabel(statusDetail);
      const updated: Visit = {
        ...visit,
        checkout_time: now.toISOString(),
        checkout_lat: loc.lat,
        checkout_lng: loc.lng,
        checkout_distance_m: currentDist,
        checkout_accuracy_m: loc.acc,
        status: isNoMeet ? 'NoMeet' : 'Completed',
        visit_stage: 'COMPLETED',
        meet_result: isNoMeet ? 'NoMeet' : 'Meet',
        visit_status_detail: statusDetail
      };

      db.updateVisit(updated);
      setVisit(updated);
      onUpdate();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể check-out lên Dataverse.';
      alert(message);
    } finally {
      setIsSubmittingVisit(false);
    }
  };

  const demoAdd15Min = () => {
    if (!visit || !visit.checkin_time) return;
    const oldTime = new Date(visit.checkin_time);
    oldTime.setMinutes(oldTime.getMinutes() - 15);
    const updated = { ...visit, checkin_time: oldTime.toISOString() };
    setVisit(updated);
    db.updateVisit(updated);
  };

  // --- RENDER ---

  const duration = visit.checkin_time && visit.checkout_time
    ? Math.round((new Date(visit.checkout_time).getTime() - new Date(visit.checkin_time).getTime()) / 60000)
    : visit.checkin_time
      ? Math.round((new Date().getTime() - new Date(visit.checkin_time).getTime()) / 60000)
      : 0;

  return (
    <div className="space-y-6 pb-20">
      {/* TOP: Proof & Distance */}
      <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center sticky top-0 z-10">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${currentDist <= 20 ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="font-bold text-gray-800 text-sm">Dist: {text(currentDist)}m</span>
            <span className="text-xs text-gray-400">/ 20m</span>
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5 truncate">
            {deviceLoc
              ? `Lat: ${deviceLoc.lat.toFixed(6)} | Lng: ${deviceLoc.lng.toFixed(6)}${deviceLoc.acc ? ` (±${Math.round(deviceLoc.acc)}m)` : ''}`
              : 'Đang lấy tọa độ thiết bị...'}
          </p>
          {geoError && <p className="text-[10px] text-amber-600 mt-0.5 truncate">{geoError}</p>}
        </div>
        <div className="flex gap-1">
          {geoSource === 'mock' && (
            <button
              onClick={() => setMockMode(m => m === 'INSIDE' ? 'OUTSIDE' : 'INSIDE')}
              className="text-[10px] px-2 py-1 bg-gray-100 rounded border border-gray-300"
            >
              {mockMode}
            </button>
          )}
          <span className="text-[10px] px-2 py-1 bg-gray-50 rounded border border-gray-200 font-bold">
            {visit.visit_stage}
          </span>
        </div>
      </div>

      {isCompleted ? (
        <div className="bg-green-50 p-4 rounded-xl border border-green-200 text-center">
          <CheckCircle className="mx-auto text-green-600 mb-2" size={32} />
          <h3 className="font-bold text-green-800 text-lg">Hoàn tất viếng thăm</h3>
          <div className="text-left mt-4 space-y-2 text-sm text-gray-700">
            <p><b>Status:</b> {text(visit.visit_status_detail)}</p>
            <p><b>Duration:</b> {text(duration)} mins</p>
            <p><b>Check-in:</b> {formatDateTimeVN(visit.checkin_time)}</p>
            <p><b>Check-out:</b> {visit.checkout_time ? formatDateTimeVN(visit.checkout_time) : ''}</p>
            <div className="flex gap-2 mt-2">
              {visit.checkin_photo_url && <a href={visit.checkin_photo_url} target="_blank" className="text-blue-600 underline text-xs">Check-in Photo</a>}
              {visit.checkout_photo_url && <a href={visit.checkout_photo_url} target="_blank" className="text-blue-600 underline text-xs">Check-out Photo</a>}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* CARD 1: CHECK-IN (Step 1) */}
          {visit.visit_stage === 'NEW' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                Bước 1: Check-in
              </h3>

              <div className="space-y-3">
                <div className="flex gap-3 items-center">
                  <button
                    onClick={() => setPhotoModalOpen('CHECKIN')}
                    className="flex-1 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 text-sm font-medium hover:bg-gray-50"
                  >
                    {visit.checkin_photo_url ? '📷 Ảnh đã chụp (Click đổi)' : '📷 Chụp ảnh Check-in'}
                  </button>
                  {visit.checkin_photo_url && <img src={visit.checkin_photo_url} className="w-12 h-12 rounded object-cover border" />}
                </div>

                <button
                  onClick={handleCheckIn}
                  disabled={!canCheckIn}
                  className={`w-full py-3 rounded-lg font-bold text-white shadow transition-colors ${!canCheckIn ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  Check-in
                </button>

                {!canCheckIn && (
                  <p className="text-xs text-red-500 text-center">
                    {!visit.checkin_photo_url ? 'Cần chụp ảnh trước. ' : ''}
                    {!hasValidGps ? 'Cần GPS thiết bị để check-in. ' : ''}
                    {currentDist > 20 ? 'Bạn đang ngoài bán kính 20m.' : ''}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CARD 2: STATUS (Step 2) */}
          {visit.visit_stage === 'CHECKED_IN' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                Bước 2: Chọn trạng thái
              </h3>

              {isLoadingStatusChoices && (
                <p className="text-xs text-gray-500 mb-3">Đang tải trạng thái từ Dataverse...</p>
              )}
              {!isLoadingStatusChoices && statusChoicesError && (
                <p className="text-xs text-amber-600 mb-3">{text(statusChoicesError)}</p>
              )}
              {!isLoadingStatusChoices && availableStatusChoices.length === 0 && (
                <p className="text-xs text-red-500 mb-3">Không có trạng thái khả dụng.</p>
              )}

              <div className="space-y-2 mb-4">
                {availableStatusChoices.map((choice) => (
                  <label key={choice.value} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="status"
                      value={String(choice.value)}
                      checked={selectedStatusValue === choice.value}
                      onChange={() => handleSelectStatus(choice)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm text-gray-700">{text(choice.label)}</span>
                  </label>
                ))}
              </div>

              <button
                onClick={confirmStatus}
                disabled={!statusDetail || isSubmittingVisit}
                className={`w-full py-3 rounded-lg font-bold text-white shadow transition-colors ${!statusDetail || isSubmittingVisit ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
              >
                Xác nhận trạng thái
              </button>

              <div className="mt-2 text-xs text-gray-500 text-center">
                {canCheckOutByTime ? 'Đủ điều kiện thời gian để Check-out' : 'Cần đủ 15 phút để Check-out'}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-green-600">
                  ✅ Đã Check-in lúc: {formatDateTimeVN(visit.checkin_time)}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">Duration: {text(duration)} mins</span>
                  <button onClick={demoAdd15Min} className="text-[10px] text-blue-600 underline">+15' Demo</button>
                </div>
              </div>
            </div>
          )}

          {/* CARD 3: CHECK-OUT (Step 3) */}
          {visit.visit_stage === 'STATUS_SELECTED' && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-800 mb-3">Bước 3: Check-out</h3>

              <div className="space-y-3">
                <div className="flex gap-3 items-center">
                  <button
                    onClick={() => setPhotoModalOpen('CHECKOUT')}
                    className="flex-1 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 text-sm font-medium hover:bg-gray-50"
                  >
                    {visit.checkout_photo_url ? '📷 Ảnh đã chụp (Click đổi)' : '📷 Chụp ảnh Check-out'}
                  </button>
                  {visit.checkout_photo_url && <img src={visit.checkout_photo_url} className="w-12 h-12 rounded object-cover border" />}
                </div>

                <button
                  onClick={handleCheckOut}
                  disabled={!canCheckOut}
                  className={`w-full py-3 rounded-lg font-bold text-white shadow transition-colors ${!canCheckOut ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
                    }`}
                >
                  Check-out
                </button>

                {!canCheckOut && (
                  <div className="text-xs text-red-500 text-center space-y-1">
                    {!visit.checkout_photo_url && <p>Cần chụp ảnh trước.</p>}
                    {!hasValidGps && <p>Cần GPS thiết bị để check-out.</p>}
                    {currentDist > 20 && <p>Bạn đang ngoài bán kính 20m.</p>}
                    {!canCheckOutByTime && <p>Cần đủ 15 phút từ lúc check-in.</p>}
                  </div>
                )}

                <div className="mt-2 pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-600">Status: <b>{text(statusDetail)}</b></p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">Duration: {text(duration)} mins</span>
                    <button onClick={demoAdd15Min} className="text-[10px] text-blue-600 underline">+15' Demo</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* PHOTO MODAL */}
      {photoModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-4 w-full max-w-sm">
            <h3 className="font-bold text-lg mb-4">Chọn ảnh Demo</h3>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                'https://picsum.photos/seed/shop1/200/200',
                'https://picsum.photos/seed/shop2/200/200',
                'https://picsum.photos/seed/shop3/200/200'
              ].map(url => (
                <img
                  key={url}
                  src={url}
                  onClick={() => handleCapture(url)}
                  className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-80 border"
                />
              ))}
            </div>
            <button onClick={() => setPhotoModalOpen(null)} className="w-full py-2 bg-gray-100 rounded-lg">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- TAB B: TASK ---

function TaskTab({ user, customer, dataSaleId, onUpdate }: { user: User, customer: Customer, dataSaleId: string, onUpdate: () => void }) {
  const isSale = user.role === 'SALE';
  const today = todayVNDate();
  const plus3Days = addDays(today, 3);

  // Filter tasks: Status "Đang xử lý" (or Open) AND due_date <= today+3
  // Note: Seed data uses 'Open', let's map 'Open' to 'Đang xử lý' logic or just use 'Open'
  // Requirement says status == "Đang xử lý". Let's assume 'Open' in seed is 'Đang xử lý'.

  const tasks = db.getTasksByCustomer(dataSaleId, customer.id).filter(t => {
    const isProcessing = t.status === 'Open' || t.status === 'Đang xử lý';
    const isDueSoon = t.due_date <= plus3Days;
    return isProcessing && isDueSoon;
  }).sort((a, b) => a.due_date.localeCompare(b.due_date));

  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Edit state
  const [editStatus, setEditStatus] = useState<string>('');
  const [editResult, setEditResult] = useState<string>('');
  const [editNote, setEditNote] = useState<string>('');

  // Create state
  const [isCreating, setIsCreating] = useState(false);
  const [createTitle, setCreateTitle] = useState('');
  const [createDueDate, setCreateDueDate] = useState(today);
  const [createPriority, setCreatePriority] = useState<'High' | 'Normal'>('Normal');
  const [createNote, setCreateNote] = useState('');

  const handleExpand = (t: Task) => {
    if (!isSale) return;
    if (expandedTaskId === t.id) {
      setExpandedTaskId(null);
    } else {
      setExpandedTaskId(t.id);
      setEditStatus(t.status === 'Open' ? 'Đang xử lý' : t.status);
      setEditResult(t.result || 'Thành Công');
      setEditNote(t.result_note || '');
    }
  };

  const handleSave = (t: Task) => {
    if (editStatus === 'Hoàn Thành') {
      if (!editResult || !editNote) {
        alert("Vui lòng nhập kết quả và mô tả");
        return;
      }
    }

    const updated: Task = {
      ...t,
      status: editStatus as any,
      result: editStatus === 'Hoàn Thành' ? editResult as any : undefined,
      result_note: editNote,
      completed_at_server: editStatus === 'Hoàn Thành' ? new Date().toISOString() : undefined
    };

    db.updateTask(updated);
    setExpandedTaskId(null);
    onUpdate();
  };

  const handleCreateTask = () => {
    if (!createTitle || !createDueDate) {
      alert("Vui lòng nhập tiêu đề và ngày đến hạn");
      return;
    }

    const newTask: Task = {
      id: `task_${Date.now()}`,
      sale_id: user.id,
      customer_id: customer.id,
      title: createTitle,
      due_date: createDueDate,
      status: 'Đang xử lý',
      priority: createPriority === 'High' ? 'High' : 'Medium', // Map Normal to Medium
      result_note: createNote,
      created_at_server: new Date().toISOString()
    };

    db.addTask(newTask);
    setIsCreating(false);
    setCreateTitle('');
    setCreateDueDate(today);
    setCreatePriority('Normal');
    setCreateNote('');
    onUpdate();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Task đến hạn (≤ +3 ngày)</h3>
        {isSale && (
          <button
            onClick={() => setIsCreating(true)}
            className="p-1.5 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      {tasks.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-4">Không có task nào cần xử lý.</p>
      )}

      <div className="space-y-3">
        {tasks.map(t => {
          const isOverdue = t.due_date < today;
          const isExpanded = expandedTaskId === t.id;

          return (
            <div
              key={t.id}
              className={`bg-white rounded-xl shadow-sm border transition-all ${isOverdue ? 'border-l-4 border-l-red-500 border-gray-200' : 'border-gray-200'
                }`}
            >
              {/* Header Row */}
              <div
                onClick={() => handleExpand(t)}
                className="p-4 flex justify-between items-start cursor-pointer"
              >
                <div>
                  <h4 className={`font-semibold ${isOverdue ? 'text-red-700' : 'text-gray-800'}`}>{text(t.title)}</h4>
                  <div className="flex gap-2 mt-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${t.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {text(t.priority)}
                    </span>
                    <span className={`text-[10px] ${isOverdue ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                      Due: {text(t.due_date)}
                    </span>
                  </div>
                </div>
                {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
              </div>

              {/* Expanded Content */}
              {isExpanded && isSale && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3 bg-gray-50 rounded-b-xl">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Trạng thái</label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditStatus('Đang xử lý')}
                          className={`flex-1 py-2 text-xs font-bold rounded border ${editStatus === 'Đang xử lý' ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-gray-600 border-gray-200'}`}
                        >
                          Đang xử lý
                        </button>
                        <button
                          onClick={() => setEditStatus('Hoàn Thành')}
                          className={`flex-1 py-2 text-xs font-bold rounded border ${editStatus === 'Hoàn Thành' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-white text-gray-600 border-gray-200'}`}
                        >
                          Hoàn Thành
                        </button>
                      </div>
                    </div>

                    {editStatus === 'Hoàn Thành' && (
                      <>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Kết quả</label>
                          <select
                            value={editResult}
                            onChange={(e) => setEditResult(e.target.value)}
                            className="w-full p-2 text-sm border border-gray-300 rounded bg-white"
                          >
                            <option value="Thành Công">Thành Công</option>
                            <option value="Không Thành Công">Không Thành Công</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Mô tả kết quả (*)</label>
                          <textarea
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            className="w-full p-2 text-sm border border-gray-300 rounded h-20"
                            placeholder="Nhập ghi chú..."
                          />
                        </div>
                      </>
                    )}

                    <button
                      onClick={() => handleSave(t)}
                      className="w-full py-2 bg-blue-600 text-white font-bold rounded shadow hover:bg-blue-700 text-sm"
                    >
                      Lưu
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* CREATE TASK MODAL */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-4">
            <h3 className="font-bold text-lg text-gray-800">Tạo Task Mới</h3>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Tiêu đề (*)</label>
              <input
                value={createTitle}
                onChange={e => setCreateTitle(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded text-sm"
                placeholder="Nhập tiêu đề task..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Ngày đến hạn (*)</label>
              <input
                type="date"
                value={createDueDate}
                onChange={e => setCreateDueDate(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Độ ưu tiên</label>
              <select
                value={createPriority}
                onChange={e => setCreatePriority(e.target.value as any)}
                className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
              >
                <option value="Normal">Bình thường</option>
                <option value="High">Cao</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Ghi chú</label>
              <textarea
                value={createNote}
                onChange={e => setCreateNote(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded text-sm h-20"
                placeholder="Nhập ghi chú..."
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsCreating(false)}
                className="flex-1 py-2 bg-gray-100 text-gray-700 font-bold rounded"
              >
                Hủy
              </button>
              <button
                onClick={handleCreateTask}
                className="flex-1 py-2 bg-blue-600 text-white font-bold rounded"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- TAB C: PRODUCT ---

function ProductTab({ user, customer, dataSaleId }: { user: User, customer: Customer, dataSaleId: string }) {
  const canAddProduct = user.role === 'SALE' || user.role === 'SUP';
  const products = db.getProducts();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedUoms, setSelectedUoms] = useState<Record<string, string>>({}); // productId -> uomCode

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    (p.spec && p.spec.toLowerCase().includes(debouncedSearch.toLowerCase()))
  );

  const handleAdd = (p: Product) => {
    if (!canAddProduct) return;
    const qty = quantities[p.id] || 1;
    const uomCode = selectedUoms[p.id] || (p.uoms && p.uoms.length > 0 ? p.uoms[0].uom_code : 'UNIT');
    const uom = p.uoms?.find(u => u.uom_code === uomCode);
    const uomName = uom?.uom_name || 'Unit';
    const listPrice = uom?.list_price || p.list_price;

    // Determine stock status
    const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
    const stockQty = db.getStockQty(warehouseId, p.id, uomCode);
    const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';
    const isBackorder = stockQty < qty;

    // Get current cart
    const cart = db.getCart(dataSaleId, customer.id);

    // Check if exists (same product AND same UOM)
    const existingIdx = cart.findIndex(item => item.product_id === p.id && item.uom_code === uomCode);

    if (existingIdx >= 0) {
      cart[existingIdx].qty += qty;
      // Update snapshots
      cart[existingIdx].stock_status_snapshot = stockStatus;
      cart[existingIdx].stock_qty_snapshot = stockQty;
      cart[existingIdx].backorder_flag = cart[existingIdx].qty > stockQty;
      cart[existingIdx].line_amount_snapshot = cart[existingIdx].qty * cart[existingIdx].net_price_snapshot;
    } else {
      // New item
      // Calculate net price (mock tier discount logic if needed, for now list_price)
      const netPrice = listPrice;

      cart.push({
        product_id: p.id,
        qty,
        uom_code: uomCode,
        uom_name: uomName,
        list_price_snapshot: listPrice,
        net_price_snapshot: netPrice,
        line_amount_snapshot: qty * netPrice,
        stock_status_snapshot: stockStatus,
        stock_qty_snapshot: stockQty,
        backorder_flag: isBackorder
      });
    }

    db.updateCart(dataSaleId, customer.id, cart);
    alert(`Added ${qty} ${uomName} x ${p.name} to Draft Order`);
    setQuantities(prev => ({ ...prev, [p.id]: 1 }));
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm"
          placeholder="Search products..."
        />
      </div>

      <div className="space-y-2">
        {filtered.map(p => {
          const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
          const currentUomCode = selectedUoms[p.id] || (p.uoms && p.uoms.length > 0 ? p.uoms[0].uom_code : 'UNIT');
          const currentUom = p.uoms?.find(u => u.uom_code === currentUomCode);
          const price = currentUom?.list_price || p.list_price;

          const stockQty = db.getStockQty(warehouseId, p.id, currentUomCode);
          const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';

          const stockColor = stockStatus === 'In' ? 'text-green-600' : stockStatus === 'Low' ? 'text-orange-600' : 'text-red-600';
          const stockLabel = stockStatus === 'In' ? `Còn hàng (${stockQty})` : stockStatus === 'Low' ? `Sắp hết (${stockQty})` : 'Hết hàng (0)';

          return (
            <div key={p.id} className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-800 text-sm">{text(p.name)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{text(p.spec)}</p>

                  {/* UOM Selector */}
                  {p.uoms && p.uoms.length > 0 && (
                    <div className="mt-2">
                      <select
                        value={currentUomCode}
                        onChange={(e) => setSelectedUoms({ ...selectedUoms, [p.id]: e.target.value })}
                        className="text-xs border border-gray-300 rounded px-2 py-1 bg-gray-50"
                      >
                        {p.uoms.map(u => (
                          <option key={u.uom_code} value={u.uom_code}>{u.uom_name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex gap-2 mt-2 items-center">
                    <p className="text-xs text-blue-600 font-bold">{formatCurrency(price)}</p>
                    <span className={`text-[10px] font-medium ${stockColor} bg-gray-50 px-1 rounded border border-gray-100`}>
                      {stockLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <input
                  type="number"
                  min="1"
                  value={quantities[p.id] || 1}
                  onChange={(e) => setQuantities({ ...quantities, [p.id]: parseInt(e.target.value) || 1 })}
                  className="w-16 p-1.5 border border-gray-200 rounded text-center text-sm"
                />
                <button
                  onClick={() => handleAdd(p)}
                  disabled={!canAddProduct}
                  className={`flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1 ${canAddProduct ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400'}`}
                >
                  <ShoppingCart size={14} />
                  {stockStatus === 'Out' ? 'Đặt trước' : 'Thêm'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- TAB D: ORDER ---

function OrderTab({ user, customer, dataSaleId }: { user: User, customer: Customer, dataSaleId: string }) {
  const isSale = user.role === 'SALE';
  const [cart, setCart] = useState<CartItem[]>(db.getCart(dataSaleId, customer.id));
  const [submittedOrders, setSubmittedOrders] = useState<OrderRequest[]>([]);
  const products = db.getProducts();

  const refresh = () => {
    setCart(db.getCart(dataSaleId, customer.id));
    // Get latest 3 submitted orders for this customer
    const allOrders = db.getOrdersByCustomer(dataSaleId, customer.id)
      .sort((a, b) => new Date(b.requested_time).getTime() - new Date(a.requested_time).getTime())
      .slice(0, 3);
    setSubmittedOrders(allOrders);
  };

  // Poll for cart changes
  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 1000);
    return () => clearInterval(interval);
  }, [dataSaleId, customer.id]);

  const updateQty = (productId: string, uomCode: string, delta: number) => {
    if (!isSale) return;
    const newCart = [...cart];
    const idx = newCart.findIndex(c => c.product_id === productId && c.uom_code === uomCode);
    if (idx >= 0) {
      newCart[idx].qty += delta;
      if (newCart[idx].qty <= 0) {
        newCart.splice(idx, 1);
      } else {
        newCart[idx].line_amount_snapshot = newCart[idx].qty * newCart[idx].net_price_snapshot;
        // Re-check backorder status
        const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
        const stockQty = db.getStockQty(warehouseId, productId, uomCode);
        newCart[idx].backorder_flag = newCart[idx].qty > stockQty;
      }
      db.updateCart(dataSaleId, customer.id, newCart);
      setCart(newCart);
    }
  };

  const handleSubmitOrder = () => {
    if (!isSale) return;
    if (cart.length === 0) return;

    const totalAmount = cart.reduce((sum, item) => sum + item.line_amount_snapshot, 0);

    const newOrder: OrderRequest = {
      id: `ord_${Date.now()}`,
      sale_id: dataSaleId,
      customer_id: customer.id,
      status: 'Created',
      total_amount: totalAmount,
      requested_time: new Date().toISOString(),
      lines: cart.map((item, idx) => ({
        id: `ol_${Date.now()}_${idx}`,
        request_id: `ord_${Date.now()}`,
        product_id: item.product_id,
        qty: item.qty,
        uom_code: item.uom_code,
        uom_name: item.uom_name,
        unit_price_snapshot: item.net_price_snapshot,
        line_amount_snapshot: item.line_amount_snapshot
      }))
    };

    db.addOrder(newOrder);
    db.clearCart(dataSaleId, customer.id);
    setCart([]);
    alert("Đã gửi yêu cầu lên đơn thành công!");
    refresh();
  };

  const totalCartValue = cart.reduce((sum, item) => sum + item.line_amount_snapshot, 0);

  return (
    <div className="space-y-6">
      {/* Draft Order Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <ShoppingCart size={18} className="text-blue-600" />
          Đơn hàng tạm tính (Draft)
        </h3>

        {cart.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            Chưa có sản phẩm nào trong giỏ.
            <br />Qua tab "Product" để thêm.
          </div>
        ) : (
          <div className="space-y-3">
            {cart.map((item, idx) => {
              const p = products.find(prod => prod.id === item.product_id);
              return (
                <div key={`${item.product_id}_${item.uom_code}_${idx}`} className="flex justify-between items-start border-b border-gray-100 pb-2 last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800 text-sm">{text(p?.name)}</p>
                    <div className="flex gap-2 text-xs text-gray-500 mt-0.5">
                      <span>{item.uom_name}</span>
                      <span>x {formatCurrency(item.net_price_snapshot)}</span>
                    </div>
                    {item.backorder_flag && (
                      <span className="text-[10px] text-red-600 bg-red-50 px-1 rounded font-bold">Backorder</span>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-2 bg-gray-50 rounded p-0.5">
                      <button
                        onClick={() => updateQty(item.product_id, item.uom_code, -1)}
                        disabled={!isSale}
                        className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-gray-600 font-bold"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold w-6 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.product_id, item.uom_code, 1)}
                        disabled={!isSale}
                        className="w-6 h-6 flex items-center justify-center bg-white rounded shadow-sm text-blue-600 font-bold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-bold text-blue-600">
                      {formatCurrency(item.line_amount_snapshot)}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="pt-3 border-t border-gray-200 flex justify-between items-center">
              <span className="font-bold text-gray-700">Tổng cộng:</span>
              <span className="font-bold text-xl text-blue-700">{formatCurrency(totalCartValue)}</span>
            </div>

            <button
              onClick={handleSubmitOrder}
              disabled={!isSale}
              className={`w-full py-3 font-bold rounded-lg shadow mt-2 ${isSale ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400'}`}
            >
              Gửi yêu cầu lên đơn
            </button>
          </div>
        )}
      </div>

      {/* Recent Submitted Orders */}
      <div>
        <h3 className="font-bold text-gray-700 text-sm uppercase mb-3">Đơn hàng vừa lên (3 gần nhất)</h3>
        <div className="space-y-3">
          {submittedOrders.length === 0 && <p className="text-gray-400 text-sm">Chưa có đơn hàng nào.</p>}
          {submittedOrders.map(o => (
            <div key={o.id} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-gray-800 text-sm">#{o.id.slice(-6)}</p>
                  <p className="text-xs text-gray-500">{formatDateTimeVN(o.requested_time)}</p>
                </div>
                <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${o.status === 'Approved' ? 'bg-green-100 text-green-700' :
                  o.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                  {o.status}
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-gray-100 pt-2">
                <span className="text-xs text-gray-500">{o.lines?.length || 0} items</span>
                <span className="font-bold text-blue-600 text-sm">{formatCurrency(o.total_amount)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- TAB E: HISTORY ---

function HistoryTab({ user, customer, dataSaleId }: { user: User, customer: Customer, dataSaleId: string }) {
  const visits = db.getVisitsByCustomer(dataSaleId, customer.id)
    .sort((a, b) => new Date(b.checkin_time).getTime() - new Date(a.checkin_time).getTime());

  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Lịch sử viếng thăm</h3>
      {visits.length === 0 && <p className="text-sm text-gray-400 text-center">Chưa có lịch sử.</p>}

      <div className="space-y-3">
        {visits.map(v => {
          const isExpanded = expandedId === v.id;
          return (
            <div key={v.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div
                onClick={() => setExpandedId(isExpanded ? null : v.id)}
                className="p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-bold text-gray-800">{formatDateTimeVN(v.checkin_time)}</p>
                  <p className="text-xs text-gray-500 mt-1">{text(v.visit_status_detail || v.status)}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${v.meet_result === 'Meet' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {v.meet_result === 'Meet' ? 'Đã gặp' : 'Không gặp'}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-1">{v.duration_min || 0} mins</p>
                </div>
              </div>

              {isExpanded && (
                <div className="px-3 pb-3 pt-0 bg-gray-50 border-t border-gray-100">
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {v.checkin_photo_url && (
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1">Check-in</p>
                        <a href={v.checkin_photo_url} target="_blank" className="block">
                          <img src={v.checkin_photo_url} className="w-full h-20 object-cover rounded border" />
                        </a>
                      </div>
                    )}
                    {v.checkout_photo_url && (
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1">Check-out</p>
                        <a href={v.checkout_photo_url} target="_blank" className="block">
                          <img src={v.checkout_photo_url} className="w-full h-20 object-cover rounded border" />
                        </a>
                      </div>
                    )}
                  </div>
                  {v.summary && (
                    <div className="mt-2">
                      <p className="text-[10px] text-gray-500 font-bold">Ghi chú:</p>
                      <p className="text-xs text-gray-700">{text(v.summary)}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- TAB F: PURCHASES ---

function PurchasesTab({ user, customer, dataSaleId }: { user: User, customer: Customer, dataSaleId: string }) {
  const orders = db.getOrdersByCustomer(dataSaleId, customer.id)
    .filter(o => ['Created', 'Pending', 'Rejected'].includes(o.status))
    .sort((a, b) => new Date(b.requested_time).getTime() - new Date(a.requested_time).getTime());

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const products = db.getProducts();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Lịch sử đơn hàng</h3>
      {orders.length === 0 && <p className="text-sm text-gray-400 text-center">Chưa có đơn hàng.</p>}

      <div className="space-y-3">
        {orders.map(o => {
          const isExpanded = expandedId === o.id;
          return (
            <div key={o.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div
                onClick={() => setExpandedId(isExpanded ? null : o.id)}
                className="p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-bold text-gray-800">{o.id}</p>
                  <p className="text-xs text-gray-500 mt-1">{formatDateVN(o.requested_time)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-blue-600">{formatCurrency(o.total_amount)}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded ${o.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                    {o.status}
                  </span>
                </div>
              </div>

              {isExpanded && (
                <div className="px-3 pb-3 pt-0 bg-gray-50 border-t border-gray-100">
                  <div className="mt-2 space-y-2">
                    {o.lines && o.lines.length > 0 ? (
                      o.lines.map((line, idx) => {
                        const p = products.find(prod => prod.id === line.product_id);
                        return (
                          <div key={idx} className="flex justify-between text-xs border-b border-gray-200 pb-1 last:border-0">
                            <div className="flex-1">
                              <p className="font-medium text-gray-700">{text(p?.name)}</p>
                              <p className="text-gray-500">{line.qty} x {formatCurrency(line.unit_price_snapshot)}</p>
                            </div>
                            <p className="font-medium text-gray-800">{formatCurrency(line.line_amount_snapshot)}</p>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-gray-400 italic">Không có chi tiết sản phẩm</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- TAB G: REWARDS ---

function RewardsTab({ user, customer }: { user: User, customer: Customer }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Thông tin thưởng</h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Reward kỳ tiếp theo</p>
          <p className="text-lg font-bold text-blue-600">{customer.reward_next_period || 'Chưa có'}</p>
        </div>

        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Doanh số quý</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(customer.quarterly_revenue || 0)}</p>
        </div>

        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Số Nhóm Sản phẩm</p>
          <p className="text-lg font-bold text-purple-600">{customer.product_group_count || 0}</p>
        </div>

        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Số Đơn hàng</p>
          <p className="text-lg font-bold text-orange-600">{customer.order_count_quarter || 0}</p>
        </div>
      </div>

      <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
        <p className="text-xs text-blue-800 italic">
          * Số liệu được cập nhật đến hết ngày hôm qua. Vui lòng liên hệ SUP nếu có thắc mắc.
        </p>
      </div>
    </div>
  );
}

// --- TAB H: SUGGEST ---

function SuggestTab({ user, customer, dataSaleId }: { user: User, customer: Customer, dataSaleId: string }) {
  const isSale = user.role === 'SALE';
  const products = db.getProducts();
  const suggestions = db.getSuggestionsByCustomer(customer.id);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedUoms, setSelectedUoms] = useState<Record<string, string>>({});

  const notReorderSuggestions = suggestions.filter((s) => s.suggest_bucket === 'NOT_REORDER_3M').slice(0, 10);
  const recommendedSuggestions = suggestions.filter((s) => s.suggest_bucket === 'RECOMMENDED').slice(0, 10);

  const handleAdd = (p: Product) => {
    if (!isSale) return;

    const qty = quantities[p.id] || 1;
    const defaultUomCode = p.uoms?.[0]?.uom_code || 'UNIT';
    const uomCode = selectedUoms[p.id] || defaultUomCode;
    const uom = p.uoms?.find((u) => u.uom_code === uomCode);
    const uomName = uom?.uom_name || 'Unit';
    const listPrice = uom?.list_price || p.list_price;

    const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
    const stockQty = db.getStockQty(warehouseId, p.id, uomCode);
    const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';
    const isBackorder = stockQty < qty;

    const cart = db.getCart(dataSaleId, customer.id);
    const existingIdx = cart.findIndex(item => item.product_id === p.id && item.uom_code === uomCode);

    if (existingIdx >= 0) {
      cart[existingIdx].qty += qty;
      cart[existingIdx].stock_status_snapshot = stockStatus;
      cart[existingIdx].stock_qty_snapshot = stockQty;
      cart[existingIdx].backorder_flag = cart[existingIdx].qty > stockQty;
      cart[existingIdx].line_amount_snapshot = cart[existingIdx].qty * cart[existingIdx].net_price_snapshot;
    } else {
      cart.push({
        product_id: p.id,
        qty,
        uom_code: uomCode,
        uom_name: uomName,
        list_price_snapshot: listPrice,
        net_price_snapshot: listPrice,
        line_amount_snapshot: qty * listPrice,
        stock_status_snapshot: stockStatus,
        stock_qty_snapshot: stockQty,
        backorder_flag: isBackorder
      });
    }

    db.updateCart(dataSaleId, customer.id, cart);
    alert('Added ' + qty + ' ' + uomName + ' x ' + p.name + ' to Draft Order');
    setQuantities(prev => ({ ...prev, [p.id]: 1 }));
  };

  const renderSuggestionSection = (title: string, items: typeof suggestions) => (
    <section>
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">{title}</h3>
      {items.length === 0 ? (
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 text-xs text-gray-400">
          Chưa có sản phẩm đề xuất.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((s) => {
            const p = products.find((prod) => prod.id === s.product_id);
            if (!p) return null;

            const warehouseId = customer.province === 'KhanhHoa' ? 'HCM' : 'BD';
            const currentUomCode = selectedUoms[p.id] || s.default_uom_code || (p.uoms?.[0]?.uom_code || 'UNIT');
            const currentUom = p.uoms?.find(u => u.uom_code === currentUomCode);
            const price = currentUom?.list_price || p.list_price;
            const stockQty = db.getStockQty(warehouseId, p.id, currentUomCode);
            const stockStatus = stockQty > 5 ? 'In' : stockQty > 0 ? 'Low' : 'Out';
            const stockColor = stockStatus === 'In' ? 'text-green-600' : stockStatus === 'Low' ? 'text-orange-600' : 'text-red-600';
            const stockLabel = stockStatus === 'In'
              ? 'Còn hàng (' + stockQty + ')'
              : stockStatus === 'Low'
                ? 'Sắp hết (' + stockQty + ')'
                : 'Hết hàng (0)';

            return (
              <div key={s.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-gray-800 text-sm">{text(p.name)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{text(s.note || p.spec)}</p>
                    <p className="text-[10px] text-gray-400 mt-1">Điểm đề xuất: {s.confidence_score}</p>

                    {p.uoms && p.uoms.length > 0 && (
                      <div className="mt-2">
                        <select
                          value={currentUomCode}
                          onChange={(e) => setSelectedUoms({ ...selectedUoms, [p.id]: e.target.value })}
                          className="text-xs border border-gray-300 rounded px-2 py-1 bg-gray-50"
                        >
                          {p.uoms.map((u) => (
                            <option key={u.uom_code} value={u.uom_code}>{u.uom_name}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="flex gap-2 mt-2 items-center">
                      <p className="text-xs text-blue-600 font-bold">{formatCurrency(price)}</p>
                      <span className={'text-[10px] font-medium ' + stockColor + ' bg-gray-50 px-1 rounded border border-gray-100'}>
                        {stockLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3">
                  <input
                    type="number"
                    min="1"
                    value={quantities[p.id] || 1}
                    onChange={(e) => setQuantities({ ...quantities, [p.id]: parseInt(e.target.value, 10) || 1 })}
                    className="w-16 p-1.5 border border-gray-200 rounded text-center text-sm"
                  />
                  <button
                    onClick={() => handleAdd(p)}
                    disabled={!isSale}
                    className={
                      'flex-1 py-1.5 rounded text-xs font-bold flex items-center justify-center gap-1 ' +
                      (isSale ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400')
                    }
                  >
                    <ShoppingCart size={14} />
                    {stockStatus === 'Out' ? 'Đặt trước' : 'Thêm'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      {renderSuggestionSection('NOT_REORDER_3M', notReorderSuggestions)}
      {renderSuggestionSection('RECOMMENDED', recommendedSuggestions)}
    </div>
  );
}

// --- TAB I: PROMOTION ---

function PromotionTab({ user, customer }: { user: User, customer: Customer }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Vouchers</h3>

      <div className="space-y-3">
        {[
          { id: 'v1', code: 'GIAM50K', desc: 'Giảm 50k cho đơn từ 500k', value: 50000 },
          { id: 'v2', code: 'GIAM20K', desc: 'Giảm 20k cho đơn từ 200k', value: 20000 },
        ].map(v => (
          <div key={v.id} className="bg-white p-3 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
            <div>
              <p className="font-bold text-blue-600 text-sm">{v.code}</p>
              <p className="text-xs text-gray-500">{v.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- TAB J: DEBT ---

function DebtTab({ user, customer }: { user: User, customer: Customer }) {
  const demoLines = [
    {
      id: "d-001",
      customer_id: customer.id,
      doc_type: "SO",
      doc_code: "SO-0002",
      doc_date: "2026-02-10",
      due_date: "2026-03-10",
      amount: 1500000,
      paid_amount: 500000,
      balance: 1000000,
      status: "Overdue"
    },
    {
      id: "d-002",
      customer_id: customer.id,
      doc_type: "INV",
      doc_code: "INV-0123",
      doc_date: "2026-02-18",
      due_date: "2026-03-18",
      amount: 800000,
      paid_amount: 0,
      balance: 800000,
      status: "DueSoon"
    },
    {
      id: "d-003",
      customer_id: customer.id,
      doc_type: "SO",
      doc_code: "SO-0005",
      doc_date: "2026-01-20",
      due_date: "2026-02-20",
      amount: 600000,
      paid_amount: 0,
      balance: 600000,
      status: "Overdue"
    }
  ];

  const sortedLines = [...demoLines].sort((a, b) => a.doc_date.localeCompare(b.doc_date));

  const totalDebt = demoLines.reduce((sum, d) => sum + d.balance, 0);
  const overdueDebt = demoLines.filter(d => d.status === 'Overdue').reduce((sum, d) => sum + d.balance, 0);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">CÔNG NỢ CHI TIẾT</h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Tổng nợ</p>
          <p className="text-lg font-bold text-gray-800">{formatCurrency(totalDebt)}</p>
        </div>
        <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Quá hạn</p>
          <p className="text-lg font-bold text-red-600">{formatCurrency(overdueDebt)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div
              className="grid px-3 py-2 bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase"
              style={{ gridTemplateColumns: '130px minmax(220px, 1fr) 130px 130px 130px' }}
            >
              <span className="sticky left-0 z-20 bg-gray-50 border-r border-gray-200 pr-3">Ngày tháng</span>
              <span>Nội dung</span>
              <span className="text-right">Phát sinh</span>
              <span className="text-right">Thanh toán</span>
              <span className="text-right">Còn lại</span>
            </div>

            {sortedLines.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Không có công nợ.</p>}
            {sortedLines.map((d) => (
              <div
                key={d.id}
                className="grid px-3 py-2 border-b border-gray-100 last:border-0 text-xs items-start"
                style={{ gridTemplateColumns: '130px minmax(220px, 1fr) 130px 130px 130px' }}
              >
                <span className="sticky left-0 z-10 bg-white border-r border-gray-100 pr-3 text-gray-600 whitespace-nowrap">
                  {text(d.doc_date)}
                </span>
                <span className="text-gray-700 whitespace-nowrap overflow-hidden text-ellipsis pr-2">
                  {text(d.doc_type)} - {text(d.doc_code)}
                </span>
                <span className="text-right text-gray-800 whitespace-nowrap">{formatCurrency(d.amount)}</span>
                <span className="text-right text-green-700 whitespace-nowrap">{formatCurrency(d.paid_amount)}</span>
                <span className="text-right font-bold text-red-600 whitespace-nowrap">{formatCurrency(d.balance)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

