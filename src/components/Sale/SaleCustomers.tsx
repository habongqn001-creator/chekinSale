import React, { useEffect, useMemo, useState } from 'react';
import { User, Customer } from '../../types';
import { useRef } from 'react';
import { db } from '../../data';
import { distanceMeters, text, normalizeTier } from '../../utils';
import { Plus, X, Phone, MapPin } from 'lucide-react';
import CustomerVisitDetail from './CustomerVisitDetail';
import { canCreateCustomer } from '../../services/permissions';
import { AppCard, EmptyState } from '../../shared/components';
import { fetchCrdfdEmployees, getCustomersWithCache } from '../../services/dataverse';
import { getStoredToken, getStoredUser } from '../../services/auth/microsoftAuth';
import {
  findEmployeeByLoginEmail,
  normalizeEmployeeProfiles,
} from '../../services/employeeProfileService';
import { buildScopedCustomers } from '../../selectors/customerSelector';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import { List, type RowComponentProps } from 'react-window';
import { resolveCustomerScope } from '../../services/permissionService';

type LatLng = { lat: number; lng: number };

type AddCustomerForm = {
  store_type: string;
  name: string;
  tax_code: string;
  birth_date: string;
  phone: string;
  industry_detail: string;
  district: string;
  province: string;
  payment_term: string;
  initial_potential: string;
  representative_desc: string;
  initial_general_info: string;
  address: string;
  tier: string;
  transaction_status: Customer['transaction_status'] | string;
};

const DISTRICT_COORDS: Record<string, LatLng> = {
  NhaTrang: { lat: 12.2388, lng: 109.1967 },
  CamRanh: { lat: 11.9214, lng: 109.1591 },
  NinhHoa: { lat: 12.502, lng: 109.1221 },
  QuyNhon: { lat: 13.782, lng: 109.2197 },
  AnNhon: { lat: 13.8874, lng: 109.1129 },
  PhuCat: { lat: 13.8568, lng: 109.0839 },
};

const DISTRICT_PROVINCE_MAP: Record<string, string> = {
  'Nha Trang': 'KhanhHoa',
  'Cam Ranh': 'KhanhHoa',
  'Ninh Hoa': 'KhanhHoa',
  'Quy Nhon': 'BinhDinh',
  'An Nhon': 'BinhDinh',
  'Phu Cat': 'BinhDinh',
};

const STORE_TYPE_OPTIONS = ['Tạp hóa', 'Nhà thuốc', 'Đại lý', 'Siêu thị mini', 'Cửa hàng vật tư'];
const INDUSTRY_OPTIONS = ['FMCG', 'Dược phẩm', 'Vật tư điện', 'VLXD', 'Tổng hợp'];
const PAYMENT_TERM_OPTIONS = ['Trả ngay', '7 ngày', '15 ngày', '30 ngày', '45 ngày'];
const INITIAL_POTENTIAL_OPTIONS = ['Cao', 'Trung bình', 'Thấp'];
const SEARCH_DEBOUNCE_MS = 250;
const GEOLOCATION_MOVEMENT_THRESHOLD_M = 20;
const GEOLOCATION_POLL_INTERVAL_MS = 15000;
const GEOLOCATION_OPTIONS = { enableHighAccuracy: false, maximumAge: 15000, timeout: 10000 };
const CUSTOMER_ROW_HEIGHT_PX = 174;
const CUSTOMER_ROW_GAP_PX = 12;
const CUSTOMER_LIST_OVERSCAN = 4;
const CUSTOMER_LIST_MIN_HEIGHT_PX = 220;
const CUSTOMER_LIST_BOTTOM_SAFE_SPACE_PX = 96;
const CUSTOMER_FETCH_PAGE_SIZE = 300;
const CUSTOMER_FILTER_CACHE_VERSION = 'retail-v5';

function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '');
}

function hasValidCoords(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function getCustomerCoords(c: Customer): LatLng {
  const mappedLat = typeof c.geo_lat === 'number' ? c.geo_lat : NaN;
  const mappedLng = typeof c.geo_lng === 'number' ? c.geo_lng : NaN;
  if (hasValidCoords(mappedLat, mappedLng)) {
    return { lat: mappedLat, lng: mappedLng };
  }

  const key = normalizeKey(c.district || '');
  const base = DISTRICT_COORDS[key] || { lat: 10.762622, lng: 106.660172 };
  const hash = Array.from(c.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const jitterLat = ((hash % 13) - 6) * 0.00012;
  const jitterLng = ((hash % 17) - 8) * 0.00012;
  return { lat: base.lat + jitterLat, lng: base.lng + jitterLng };
}

function mapLink(dest: LatLng, origin?: LatLng | null): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
  return origin ? `${base}&origin=${origin.lat},${origin.lng}` : base;
}

function getProvinceByDistrict(district: string, fallback: string): string {
  return DISTRICT_PROVINCE_MAP[district] || fallback;
}

function getInitialForm(user: User): AddCustomerForm {
  const defaultProvince = user.provinces[0] || '';
  return {
    store_type: STORE_TYPE_OPTIONS[0],
    name: '',
    tax_code: '',
    birth_date: '',
    phone: '',
    industry_detail: INDUSTRY_OPTIONS[0],
    district: '',
    province: defaultProvince,
    payment_term: PAYMENT_TERM_OPTIONS[0],
    initial_potential: '',
    representative_desc: '',
    initial_general_info: '',
    address: '',
    tier: 'New',
    transaction_status: 'Mới' as any,
  };
}

type CustomerListItemProps = {
  customer: Customer;
  deviceLoc: LatLng | null;
  onSelect: (id: string) => void;
};

const CustomerListItem = React.memo(function CustomerListItem({
  customer,
  deviceLoc,
  onSelect,
}: CustomerListItemProps) {
  const isInactive = customer.transaction_status === ('Ngừng giao dịch' as any);
  const dest = useMemo(() => getCustomerCoords(customer), [customer]);
  const mapHref = useMemo(
    () => mapLink(dest, deviceLoc),
    [dest.lat, dest.lng, deviceLoc?.lat, deviceLoc?.lng],
  );
  const dist = useMemo(() => {
    if (!deviceLoc) return null;
    return Math.round(distanceMeters(deviceLoc.lat, deviceLoc.lng, dest.lat, dest.lng));
  }, [deviceLoc?.lat, deviceLoc?.lng, dest.lat, dest.lng]);

  return (
    <AppCard
      className={`p-4 cursor-pointer active:bg-gray-50 transition-colors ${isInactive ? 'opacity-60 grayscale-[0.5]' : ''}`}
    >
      <div onClick={() => onSelect(customer.id)}>
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-gray-800 text-base">{text(customer.name)}</h3>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
              {text(normalizeTier(customer.tier))}
            </span>
            <span
              className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${
                customer.transaction_status === ('Đang giao dịch' as any)
                  ? 'bg-green-50 text-green-700 border-green-100'
                  : customer.transaction_status === ('Mới' as any)
                    ? 'bg-orange-50 text-orange-700 border-orange-100'
                    : 'bg-gray-100 text-gray-600 border-gray-200'
              }`}
            >
              {text(customer.transaction_status)}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Phone size={12} className="text-gray-400" />
            <span>{text(customer.phone)}</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-500">
            <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">
              {text(customer.address)}, {text(customer.district)}, {text(customer.province)}
            </span>
          </div>
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-[11px] text-blue-600 underline"
          >
            <MapPin size={11} />
            GPS: {dest.lat.toFixed(6)}, {dest.lng.toFixed(6)}
            {dist !== null && (
              <> | Cách: {dist >= 1000 ? `${(dist / 1000).toFixed(2)}km` : `${dist}m`}</>
            )}
          </a>
        </div>
      </div>
    </AppCard>
  );
});

type CustomerListRowProps = {
  customers: Customer[];
  deviceLoc: LatLng | null;
  onSelect: (id: string) => void;
};

function CustomerListRow({
  ariaAttributes,
  index,
  style,
  customers,
  deviceLoc,
  onSelect,
}: RowComponentProps<CustomerListRowProps>) {
  const customer = customers[index];
  if (!customer) return null;

  return (
    <div
      {...ariaAttributes}
      style={{
        ...style,
        boxSizing: 'border-box',
        paddingBottom: CUSTOMER_ROW_GAP_PX,
      }}
    >
      <CustomerListItem key={customer.id} customer={customer} deviceLoc={deviceLoc} onSelect={onSelect} />
    </div>
  );
}

export default function SaleCustomers({ user }: { user: User }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deviceLoc, setDeviceLoc] = useState<LatLng | null>(null);
  const [newCustomer, setNewCustomer] = useState<AddCustomerForm>(() => getInitialForm(user));
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebouncedValue(searchTerm, SEARCH_DEBOUNCE_MS);
  const [isFetchingCustomers, setIsFetchingCustomers] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const [listHeight, setListHeight] = useState(380);
  const filteredCustomers = useMemo(() => {
    const q = debouncedSearchTerm.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.name, c.phone, c.address, c.district, c.province, c.tax_code]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [customers, debouncedSearchTerm]);

  const listRowProps = useMemo(
    () => ({
      customers: filteredCustomers,
      deviceLoc,
      onSelect: setSelectedCustomerId,
    }),
    [filteredCustomers, deviceLoc],
  );
  const virtualListHeight = useMemo(() => {
    const contentHeight = filteredCustomers.length * CUSTOMER_ROW_HEIGHT_PX;
    return Math.min(listHeight, Math.max(CUSTOMER_ROW_HEIGHT_PX, contentHeight));
  }, [filteredCustomers.length, listHeight]);

  useEffect(() => {
    const updateListHeight = () => {
      const container = listContainerRef.current;
      if (!container || typeof window === 'undefined') return;

      const rect = container.getBoundingClientRect();
      const nextHeight = Math.max(
        CUSTOMER_LIST_MIN_HEIGHT_PX,
        Math.floor(window.innerHeight - rect.top - CUSTOMER_LIST_BOTTOM_SAFE_SPACE_PX),
      );

      setListHeight((prevHeight) => (Math.abs(prevHeight - nextHeight) < 1 ? prevHeight : nextHeight));
    };

    updateListHeight();
    window.addEventListener('resize', updateListHeight);
    return () => window.removeEventListener('resize', updateListHeight);
  }, [isFetchingCustomers, fetchError, filteredCustomers.length]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    const updateLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setDeviceLoc((prevLoc) => {
            if (!prevLoc) return nextLoc;
            const movedDistance = distanceMeters(prevLoc.lat, prevLoc.lng, nextLoc.lat, nextLoc.lng);
            if (movedDistance < GEOLOCATION_MOVEMENT_THRESHOLD_M) {
              return prevLoc;
            }
            return nextLoc;
          });
        },
        () => {
          setDeviceLoc((prevLoc) => (prevLoc ? null : prevLoc));
        },
        GEOLOCATION_OPTIONS
      );
    };

    updateLocation();
    const intervalId = window.setInterval(updateLocation, GEOLOCATION_POLL_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadCustomersFromDataverse = async () => {
      setIsFetchingCustomers(true);
      setFetchError('');
      try {
        if (!getStoredToken()) {
          if (!mounted) return;
          const localFallback = user.role === 'SUP' ? db.getAllActiveCustomers() : db.getCustomersBySale(user.id);
          setCustomers(localFallback);
          return;
        }

        const employeeRows = await fetchCrdfdEmployees();
        if (!mounted) return;

        const employees = normalizeEmployeeProfiles(employeeRows);
        const storedUser = getStoredUser();
        const loginIdentifiers = [user.email || '', storedUser?.email || '', storedUser?.username || ''];
        const currentEmployee = findEmployeeByLoginEmail(loginIdentifiers, employees);
        const mode = user.role === 'SUP' ? 'supervisor' : 'sale';
        const scope = resolveCustomerScope(loginIdentifiers, currentEmployee, mode);

        if (scope === 'denied') {
          setCustomers([]);
          db.customers = [];
          return;
        }

        const scopeCacheKey = [
          CUSTOMER_FILTER_CACHE_VERSION,
          user.id,
          mode,
          scope,
          currentEmployee?.employee_id || '',
        ].join('|');

        const toVisibleCustomers = (rows: Parameters<typeof buildScopedCustomers>[0]['rows']) =>
          buildScopedCustomers({
            rows,
            currentUser: user,
            currentEmployee,
            employees,
            loginIdentifiers,
            mode,
          });

        const customerLoadResult = await getCustomersWithCache({
          cacheKey: scopeCacheKey,
          pageSize: CUSTOMER_FETCH_PAGE_SIZE,
          fetchAll: scope === 'all',
        });
        if (!mounted) return;

        const visible = toVisibleCustomers(customerLoadResult.rows);

        setCustomers(visible);
        db.customers = visible;

        if (!customerLoadResult.isComplete && customerLoadResult.backgroundPromise) {
          customerLoadResult.backgroundPromise
            .then((fullRows) => {
              if (!mounted) return;
              const fullVisible = toVisibleCustomers(fullRows);
              setCustomers(fullVisible);
              db.customers = fullVisible;
            })
            .catch((error) => {
              if (!mounted) return;
              const message = error instanceof Error ? error.message : 'Không thể tải toàn bộ khách hàng.';
              console.warn('[SaleCustomers] background customer load failed', message);
            });
        }
      } catch (error) {
        if (!mounted) return;
        const message = error instanceof Error ? error.message : 'Không thể tải khách hàng từ Dataverse.';
        setFetchError(message);
        setCustomers([]);
      } finally {
        if (mounted) {
          setIsFetchingCustomers(false);
        }
      }
    };

    loadCustomersFromDataverse();
    return () => {
      mounted = false;
    };
  }, [user.id, user.role, user.email, user.provinces.join('|')]);

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreateCustomer(user)) return;

    if (!newCustomer.name || !newCustomer.phone || !newCustomer.district || !newCustomer.initial_potential) {
      alert('Vui lòng nhập đủ các trường bắt buộc (*).');
      return;
    }

    const province = getProvinceByDistrict(
      newCustomer.district,
      newCustomer.province || user.provinces[0] || 'Unknown'
    );

    const saleOwnerId =
      user.role === 'SUP'
        ? db.getSalesBySup(user.id).find((s) => s.provinces.includes(province))?.id || user.id
        : user.id;

    const customer: Customer = {
      id: `c_${Date.now()}`,
      name: newCustomer.name,
      phone: newCustomer.phone,
      province,
      district: newCustomer.district,
      address: newCustomer.address || '',
      tier: newCustomer.tier || 'New',
      transaction_status: (newCustomer.transaction_status as any) || ('Mới' as any),
      care_status: 'Active',
      status: 'Active',
      owner_sale_id: saleOwnerId,
      current_ar_debt: 0,
      store_type: newCustomer.store_type,
      tax_code: newCustomer.tax_code,
      birth_date: newCustomer.birth_date,
      industry_detail: newCustomer.industry_detail,
      payment_term: newCustomer.payment_term,
      initial_potential: newCustomer.initial_potential,
      representative_desc: newCustomer.representative_desc,
      initial_general_info: newCustomer.initial_general_info,
    };

    db.addCustomer(customer);
    setCustomers((prev) => [customer, ...prev]);
    setIsAddModalOpen(false);
    setNewCustomer(getInitialForm(user));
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
        {canCreateCustomer(user) && (
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="p-2 bg-[#3492ab] text-white rounded-full shadow-md active:scale-95 transition-transform"
          >
            <Plus size={20} />
          </button>
        )}
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search customers..."
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-[#3492ab]/20 focus:border-[#3492ab] outline-none"
        />

        {isFetchingCustomers && (
          <div className="text-center py-10 text-gray-400 text-sm">Đang tải khách hàng...</div>
        )}

        {!isFetchingCustomers && fetchError && (
          <div className="text-center py-10 text-red-500 text-sm">{fetchError}</div>
        )}

        {!isFetchingCustomers && !fetchError && filteredCustomers.length > 0 && (
          <div ref={listContainerRef}>
            <List
              rowComponent={CustomerListRow}
              rowCount={filteredCustomers.length}
              rowHeight={CUSTOMER_ROW_HEIGHT_PX}
              rowProps={listRowProps}
              overscanCount={CUSTOMER_LIST_OVERSCAN}
              style={{
                height: virtualListHeight,
                width: '100%',
              }}
            />
          </div>
        )}

        {!isFetchingCustomers && !fetchError && filteredCustomers.length === 0 && (
          <EmptyState message="No customers found." />
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="bg-[#3492ab] p-4 flex justify-between items-center text-white">
              <h3 className="font-bold">Tạo mới khách hàng</h3>
              <button type="button" onClick={() => setIsAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="p-4 space-y-3 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Loại cửa hàng</label>
                <select
                  value={newCustomer.store_type}
                  onChange={(e) => setNewCustomer({ ...newCustomer, store_type: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  {STORE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tên khách hàng *</label>
                <input
                  required
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập tên khách hàng"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">MST</label>
                <input
                  value={newCustomer.tax_code}
                  onChange={(e) => setNewCustomer({ ...newCustomer, tax_code: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập mã số thuế"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Ngày sinh</label>
                <input
                  type="date"
                  value={newCustomer.birth_date}
                  onChange={(e) => setNewCustomer({ ...newCustomer, birth_date: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Điện thoại *</label>
                <input
                  required
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Ngành nghề chi tiết</label>
                <select
                  value={newCustomer.industry_detail}
                  onChange={(e) => setNewCustomer({ ...newCustomer, industry_detail: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  {INDUSTRY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Quận huyện *</label>
                <select
                  required
                  value={newCustomer.district}
                  onChange={(e) => {
                    const district = e.target.value;
                    const fallbackProvince = user.provinces[0] || newCustomer.province;
                    setNewCustomer({
                      ...newCustomer,
                      district,
                      province: getProvinceByDistrict(district, fallbackProvince),
                    });
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="">Chọn quận/huyện</option>
                  {Object.keys(DISTRICT_PROVINCE_MAP).map((district) => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tỉnh thành</label>
                <input
                  value={newCustomer.province}
                  readOnly
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
                  placeholder="Tự động theo quận/huyện"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Điều khoản thanh toán</label>
                <select
                  value={newCustomer.payment_term}
                  onChange={(e) => setNewCustomer({ ...newCustomer, payment_term: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  {PAYMENT_TERM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tiềm năng ban đầu *</label>
                <select
                  required
                  value={newCustomer.initial_potential}
                  onChange={(e) => setNewCustomer({ ...newCustomer, initial_potential: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="">Chọn mức tiềm năng</option>
                  {INITIAL_POTENTIAL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Mô tả người đại diện</label>
                <textarea
                  value={newCustomer.representative_desc}
                  onChange={(e) => setNewCustomer({ ...newCustomer, representative_desc: e.target.value })}
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập thông tin người đại diện"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Thông tin chung ban đầu</label>
                <textarea
                  value={newCustomer.initial_general_info}
                  onChange={(e) => setNewCustomer({ ...newCustomer, initial_general_info: e.target.value })}
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập ghi chú chung ban đầu"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Địa chỉ</label>
                <input
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nhập địa chỉ cụ thể"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#3492ab] text-white font-bold rounded-xl shadow-lg hover:bg-[#267185] transition-colors mt-2"
              >
                Lưu khách hàng
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
