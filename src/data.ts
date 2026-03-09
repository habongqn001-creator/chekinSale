import { User, Customer, Task, Visit, OrderRequest, KPISaleMonth, WeeklyPlan, Product, CartItem, SpecialPriceRequest, Suggestion, Voucher, VoucherEligibility, Plan, PlanLine, UserSettings, Lang } from './types';
import { todayVNDate, toDateOnlyVN } from './utils';
import {
  normalizeOrderStatus,
  normalizePlanStatus,
  normalizeSpecialPriceRequestStatus,
  normalizeTaskStatus,
  normalizeVisitStage,
  normalizeVisitStatus,
  normalizeWeeklyPlanStatus,
} from './domain/status';
import { getVisibleCustomers } from './services/selectors';

type AppDataSnapshot = {
  customers: Customer[];
  tasks: Task[];
  visits: Visit[];
  orders: OrderRequest[];
  plans: WeeklyPlan[];
  carts: Record<string, CartItem[]>;
  specialPriceRequests: SpecialPriceRequest[];
  visitPlans: Plan[];
  planLines: PlanLine[];
  userSettings: UserSettings[];
  suggestions: Suggestion[];
  vouchers: Voucher[];
  voucherEligibility: VoucherEligibility[];
  supPlans: any[];
  kpis: KPISaleMonth[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

function asRecord<T extends Record<string, unknown>>(value: unknown, fallback: T): T {
  return isRecord(value) ? (value as T) : fallback;
}

// --- Seed Data ---

const USERS: User[] = [
  { id: 'saleA', name: 'Nguyen Van A', role: 'SALE', provinces: ['KhanhHoa'], phone: '0901234567', email: 'vana@company.com', start_date: '2022-05-15', position: 'Nhân viên kinh doanh', department: 'Phòng Bán Hàng' },
  { id: 'saleB', name: 'Tran Thi B', role: 'SALE', provinces: ['BinhDinh'], phone: '0987654321', email: 'thib@company.com', start_date: '2023-01-10', position: 'Nhân viên kinh doanh', department: 'Phòng Bán Hàng' },
  { id: 'sup1', name: 'Le Van Sup', role: 'SUP', provinces: ['KhanhHoa', 'BinhDinh'], phone: '0912345678', email: 'sup.le@company.com', start_date: '2020-03-01', position: 'Giám sát bán hàng', department: 'Phòng Quản Lý Vùng' },
];

const CUSTOMERS: Customer[] = [
  // SaleA (KhanhHoa)
  { id: 'c1', name: 'Dai Ly Minh Chau', province: 'KhanhHoa', district: 'Nha Trang', address: '123 Tran Phu', phone: '0901234567', tier: 'Diamond', transaction_status: 'Đang giao dịch', care_status: 'Good', status: 'Active', owner_sale_id: 'saleA', current_ar_debt: 15000000, reward_next_period: 'Diamond', quarterly_revenue: 450000000, product_group_count: 12, order_count_quarter: 45 },
  { id: 'c2', name: 'Tap Hoa Lan', province: 'KhanhHoa', district: 'Cam Ranh', address: '45 Hung Vuong', phone: '0902345678', tier: 'Platinum', transaction_status: 'Đang giao dịch', care_status: 'Normal', status: 'Active', owner_sale_id: 'saleA', current_ar_debt: 5000000, reward_next_period: 'Diamond', quarterly_revenue: 120000000, product_group_count: 8, order_count_quarter: 15 },
  { id: 'c3', name: 'Nha Thuoc An Khang', province: 'KhanhHoa', district: 'Ninh Hoa', address: '78 Nguyen Hue', phone: '0903456789', tier: 'Gold', transaction_status: 'Đang giao dịch', care_status: 'Risk', status: 'Active', owner_sale_id: 'saleA', current_ar_debt: 2000000, reward_next_period: 'Platinum', quarterly_revenue: 75000000, product_group_count: 5, order_count_quarter: 8 },
  // SaleB (BinhDinh)
  { id: 'c4', name: 'Sieu Thi Go', province: 'BinhDinh', district: 'Quy Nhon', address: '1 Vo Nguyen Giap', phone: '0904567890', tier: 'Silver', transaction_status: 'Đang giao dịch', care_status: 'Good', status: 'Active', owner_sale_id: 'saleB', current_ar_debt: 8000000, reward_next_period: 'Gold', quarterly_revenue: 35000000, product_group_count: 4, order_count_quarter: 5 },
  { id: 'c5', name: 'Cua Hang Tien Loi', province: 'BinhDinh', district: 'An Nhon', address: '22 Le Loi', phone: '0905678901', tier: 'Regular', transaction_status: 'Đang giao dịch', care_status: 'Normal', status: 'Active', owner_sale_id: 'saleB', current_ar_debt: 0, reward_next_period: 'Silver', quarterly_revenue: 12000000, product_group_count: 2, order_count_quarter: 2 },
  { id: 'c6', name: 'Tap Hoa Ba Bay', province: 'BinhDinh', district: 'Phu Cat', address: '99 Quang Trung', phone: '0906789012', tier: 'New', transaction_status: 'Mới', care_status: 'New', status: 'Active', owner_sale_id: 'saleB', current_ar_debt: 0, reward_next_period: 'Regular', quarterly_revenue: 0, product_group_count: 0, order_count_quarter: 0 },
  // Suspended
  { id: 'c7', name: 'Dai Ly Xau', province: 'KhanhHoa', district: 'Nha Trang', address: '666 Hell St', phone: '0666666666', tier: 'Regular', transaction_status: 'Ngừng giao dịch', care_status: 'Bad', status: 'Suspended', owner_sale_id: 'saleA', current_ar_debt: 100000000 },
];

const today = todayVNDate();
const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
const lastWeek = new Date(); lastWeek.setDate(lastWeek.getDate() - 7);

const TASKS: Task[] = [
  // SaleA
  { id: 't1', customer_id: 'c1', sale_id: 'saleA', title: 'Collect debt', due_date: toDateOnlyVN(lastWeek), priority: 'High', status: 'Open' }, // Overdue
  { id: 't2', customer_id: 'c2', sale_id: 'saleA', title: 'Upsell new product', due_date: toDateOnlyVN(yesterday), priority: 'High', status: 'Open' }, // Overdue
  { id: 't3', customer_id: 'c3', sale_id: 'saleA', title: 'Contract renewal', due_date: toDateOnlyVN(tomorrow), priority: 'Medium', status: 'Open' }, // Future
  // SaleB
  { id: 't4', customer_id: 'c4', sale_id: 'saleB', title: 'Check inventory', due_date: today, priority: 'Medium', status: 'Open' },
];

const VISITS: Visit[] = [
  // SaleA visited c1 and c2 this month
  { id: 'v1', sale_id: 'saleA', customer_id: 'c1', checkin_time: new Date().toISOString(), status: 'Completed', meet_result: 'Meet', visit_status_detail: 'Đã Gặp và chào hàng', duration_min: 20, checkin_photo_url: 'https://picsum.photos/200', checkout_photo_url: 'https://picsum.photos/200' },
  { id: 'v2', sale_id: 'saleA', customer_id: 'c2', checkin_time: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'Completed', meet_result: 'Meet', visit_status_detail: 'Đã Gặp và chào hàng', duration_min: 15 },
  // Seed past visits for c1
  { id: 'v3', sale_id: 'saleA', customer_id: 'c1', checkin_time: new Date(Date.now() - 86400000 * 5).toISOString(), status: 'Completed', meet_result: 'Meet', visit_status_detail: 'Đã Gặp và chưa chào được hàng', duration_min: 10 },
  { id: 'v4', sale_id: 'saleA', customer_id: 'c1', checkin_time: new Date(Date.now() - 86400000 * 10).toISOString(), status: 'NoMeet', meet_result: 'NoMeet', visit_status_detail: 'Chưa Gặp Được', duration_min: 0 },
];

const ORDER_REQUESTS: OrderRequest[] = [
  // SaleA
  {
    id: 'o1', sale_id: 'saleA', customer_id: 'c1', status: 'Created', total_amount: 150000000, requested_time: new Date().toISOString(),
    lines: [
      { id: 'ol1', request_id: 'o1', product_id: 'p1', qty: 100, unit_price_snapshot: 240000, line_amount_snapshot: 24000000 },
      { id: 'ol2', request_id: 'o1', product_id: 'p2', qty: 50, unit_price_snapshot: 180000, line_amount_snapshot: 9000000 },
    ]
  },
  {
    id: 'o2', sale_id: 'saleA', customer_id: 'c3', status: 'Created', total_amount: 50000000, requested_time: new Date(Date.now() - 86400000 * 5).toISOString(),
    lines: []
  },
  // SaleB
  { id: 'o3', sale_id: 'saleB', customer_id: 'c4', status: 'Created', total_amount: 80000000, requested_time: new Date().toISOString(), lines: [] },
  // Seed historical for c1
  {
    id: 'o4', sale_id: 'saleA', customer_id: 'c1', status: 'Created', total_amount: 5000000, requested_time: new Date(Date.now() - 86400000 * 20).toISOString(),
    lines: [
      { id: 'ol3', request_id: 'o4', product_id: 'p3', qty: 10, unit_price_snapshot: 210000, line_amount_snapshot: 2100000 },
      { id: 'ol4', request_id: 'o4', product_id: 'p1', qty: 5, unit_price_snapshot: 240000, line_amount_snapshot: 1200000 },
    ]
  }
];

const currentMonth = today.substring(0, 7); // YYYY-MM

const KPIS: KPISaleMonth[] = [
  { sale_id: 'saleA', month: currentMonth, target_revenue: 300000000 },
  { sale_id: 'saleB', month: currentMonth, target_revenue: 200000000 },
];

const WEEKLY_PLANS: WeeklyPlan[] = [
  { id: 'wp1', sale_id: 'saleA', status: 'Submitted', week_start: today },
  { id: 'wp2', sale_id: 'saleB', status: 'Draft', week_start: today },
];

const PRODUCTS: Product[] = [
  { id: 'p-001', name: 'Keo Apollo A500', list_price: 120000, need_approval_price: false, spec: 'Chai 500ml', uoms: [{ product_id: "p-001", uom_code: "CHAI", uom_name: "Chai", pack_size: 1, list_price: 120000, base_unit: true }] },
  { id: 'p-002', name: 'Bulong Inox 304', list_price: 350000, need_approval_price: true, spec: 'M8x30', uoms: [{ product_id: "p-002", uom_code: "HOP", uom_name: "Hộp", pack_size: 100, list_price: 350000, base_unit: true }] },
  { id: 'p-003', name: 'Băng keo điện 3M', list_price: 18000, need_approval_price: false, spec: '19mm x 10m', uoms: [{ product_id: "p-003", uom_code: "CUON", uom_name: "Cuộn", pack_size: 1, list_price: 18000, base_unit: true }] },
  { id: 'p-004', name: 'Găng tay phủ PU', list_price: 15000, need_approval_price: false, spec: 'Size L', uoms: [{ product_id: "p-004", uom_code: "DOI", uom_name: "Đôi", pack_size: 1, list_price: 15000, base_unit: true }] },
  { id: 'p1', name: 'Nước Tăng Lực X (Thùng)', list_price: 240000, need_approval_price: false, spec: 'Thùng 24 lon' },
  { id: 'p2', name: 'Trà Xanh 0 Độ (Thùng)', list_price: 180000, need_approval_price: false, spec: 'Thùng 24 chai' },
  { id: 'p3', name: 'Cafe Sữa Đá (Thùng)', list_price: 210000, need_approval_price: false, spec: 'Thùng 24 chai' },
  { id: 'p4', name: 'Combo Khuyến Mãi Đặc Biệt', list_price: 500000, need_approval_price: true, spec: 'Bộ quà tặng' },
];

const STOCK_UOM_SNAPSHOTS: Record<string, number> = {
  // HCM
  'HCM_p-001_CHAI': 12, 'HCM_p-002_HOP': 0, 'HCM_p-003_CUON': 8, 'HCM_p-004_DOI': 25,
  'HCM_p1_THUNG': 100, 'HCM_p1_LOC': 50, 'HCM_p1_LON': 200,
  'HCM_p2_THUNG': 5, 'HCM_p2_CHAI': 20, // Low stock
  'HCM_p3_THUNG': 0, // Out of stock
  'HCM_p4_BO': 50,
  // BD
  'BD_p-001_CHAI': 12, 'BD_p-002_HOP': 0, 'BD_p-003_CUON': 8, 'BD_p-004_DOI': 25,
  'BD_p1_THUNG': 10, 'BD_p1_LOC': 0, 'BD_p1_LON': 0,
  'BD_p2_THUNG': 100, 'BD_p2_CHAI': 100,
  'BD_p3_THUNG': 50,
  'BD_p4_BO': 0,
};

const SUGGESTIONS: Suggestion[] = [
  {
    id: "sg-001",
    customer_id: "c1",
    suggest_bucket: "NOT_REORDER_3M",
    product_id: "p-001",
    product_name: "Keo Apollo A500",
    spec: "Chai 500ml",
    last_purchase_date: "2025-10-20",
    days_since_last_purchase: 130,
    cycle_days: 30,
    stock_qty: 12,
    stock_uom: "Chai",
    need_approval_price: false,
    default_uom_code: "CHAI",
    confidence_score: 72,
    note: "Trước đây mua đều, gần đây dừng"
  },
  {
    id: "sg-002",
    customer_id: "c1",
    suggest_bucket: "NOT_REORDER_3M",
    product_id: "p-002",
    product_name: "Bulong Inox 304",
    spec: "M8x30",
    last_purchase_date: "2025-11-05",
    days_since_last_purchase: 114,
    cycle_days: 60,
    stock_qty: 0,
    stock_uom: "Hộp",
    need_approval_price: true,
    default_uom_code: "HOP",
    confidence_score: 65,
    note: "Khả năng cần đặt lại, hiện kho hết"
  },
  {
    id: "sg-003",
    customer_id: "c1",
    suggest_bucket: "RECOMMENDED",
    product_id: "p-003",
    product_name: "Băng keo điện 3M",
    spec: "19mm x 10m",
    last_purchase_date: "2026-01-25",
    days_since_last_purchase: 30,
    cycle_days: 30,
    stock_qty: 8,
    stock_uom: "Cuộn",
    need_approval_price: false,
    default_uom_code: "CUON",
    confidence_score: 84,
    note: "Hay đi kèm với keo/silicone"
  },
  {
    id: "sg-004",
    customer_id: "c1",
    suggest_bucket: "RECOMMENDED",
    product_id: "p-004",
    product_name: "Găng tay phủ PU",
    spec: "Size L",
    last_purchase_date: "2026-02-10",
    days_since_last_purchase: 14,
    cycle_days: 45,
    stock_qty: 25,
    stock_uom: "Đôi",
    need_approval_price: false,
    default_uom_code: "DOI",
    confidence_score: 77,
    note: "Bán thêm theo nhóm bảo hộ"
  }
];

const VOUCHERS: Voucher[] = [
  {
    id: "v-001",
    code: "VC200K",
    name: "Voucher 200K",
    description: "Giảm 200.000đ cho đơn từ 5.000.000đ",
    discount_type: "AMOUNT",
    discount_value: 200000,
    min_order_amount: 5000000,
    start_date: "2026-02-01",
    end_date: "2026-03-31",
    is_active: true
  },
  {
    id: "v-002",
    code: "VC10P",
    name: "Voucher 10%",
    description: "Giảm 10% tối đa 150.000đ cho đơn từ 2.000.000đ",
    discount_type: "PERCENT",
    discount_value: 10,
    max_discount_amount: 150000,
    min_order_amount: 2000000,
    start_date: "2026-02-15",
    end_date: "2026-03-15",
    is_active: true
  },
  {
    id: "v-003",
    code: "VC50K",
    name: "Voucher 50K",
    description: "Giảm 50.000đ cho đơn từ 1.000.000đ",
    discount_type: "AMOUNT",
    discount_value: 50000,
    min_order_amount: 1000000,
    start_date: "2026-01-01",
    end_date: "2026-12-31",
    is_active: true
  }
];

const VOUCHER_ELIGIBILITY: VoucherEligibility[] = [
  { id: "ve-001", voucher_id: "v-001", customer_id: "c1", status: "Eligible", note: "KH Gold được áp dụng" },
  { id: "ve-002", voucher_id: "v-002", customer_id: "c1", status: "Eligible", note: "" },
  { id: "ve-003", voucher_id: "v-003", customer_id: "c1", status: "Eligible", note: "" }
];

const PLANS: Plan[] = [
  { id: "pl-PAST", sale_id: "saleA", plan_date: "2026-02-20", district: "Ninh Hoa", province: "KhanhHoa", note: "Tuyến sáng", status: 'Approved', created_at_server: "2026-02-19 10:00:00" },
  { id: "pl-TODAY", sale_id: "saleA", plan_date: todayVNDate(), district: "Nha Trang", province: "KhanhHoa", note: "", status: 'Approved', created_at_server: "2026-03-01 08:00:00" },
  { id: "pl-FUTURE", sale_id: "saleA", plan_date: "2026-03-05", district: "Cam Ranh", province: "KhanhHoa", note: "", status: 'Chưa duyệt', created_at_server: "2026-03-01 09:00:00" }
];

const PLAN_LINES: PlanLine[] = [
  { id: "pll-001", plan_id: "pl-PAST", customer_id: "c3", customer_name_snapshot: "Nha Thuoc An Khang", customer_address_snapshot: "78 Nguyen Hue", created_at_server: "2026-02-19 10:01:00" },
  { id: "pll-002", plan_id: "pl-TODAY", customer_id: "c1", customer_name_snapshot: "Dai Ly Minh Chau", customer_address_snapshot: "123 Tran Phu", created_at_server: "2026-03-01 08:05:00" },
  { id: "pll-003", plan_id: "pl-FUTURE", customer_id: "c2", customer_name_snapshot: "Tap Hoa Lan", customer_address_snapshot: "45 Hung Vuong", created_at_server: "2026-03-01 09:05:00" }
];

// --- Data Store (In-Memory) ---

class DataStore {
  users = USERS;
  customers = CUSTOMERS;
  tasks = TASKS;
  visits = VISITS;
  orders = ORDER_REQUESTS;
  kpis = KPIS;
  plans = WEEKLY_PLANS;
  products = PRODUCTS;
  // stockSnapshots = STOCK_SNAPSHOTS; // Removed
  stockUomSnapshots = STOCK_UOM_SNAPSHOTS;
  suggestions = SUGGESTIONS;
  vouchers = VOUCHERS;
  voucherEligibility = VOUCHER_ELIGIBILITY;
  visitPlans: Plan[] = PLANS;
  planLines: PlanLine[] = PLAN_LINES;
  supPlans: any[] = [
    { id: 'sp1', date: todayVNDate(), province: 'KhanhHoa', sale_ids: ['saleA'], note: 'Giám sát định kỳ' }
  ];
  carts: Record<string, CartItem[]> = {}; // key: saleId_customerId
  specialPriceRequests: SpecialPriceRequest[] = [];
  userSettings: UserSettings[] = [
    { user_id: 'saleA', language: 'VI' },
    { user_id: 'saleB', language: 'VI' },
    { user_id: 'sup1', language: 'VI' },
  ];

  constructor() {
    // Load from localStorage if available, else use seed
    // For this demo, we'll just use seed to ensure consistency on reload
    // but in a real app we'd load/save.
    // To strictly follow "All data in-memory + localStorage persistence for demo":
    this.load();
  }

  save() {
    try {
      const snapshot: AppDataSnapshot = {
        customers: this.customers,
        tasks: this.tasks,
        visits: this.visits,
        orders: this.orders,
        plans: this.plans,
        carts: this.carts,
        specialPriceRequests: this.specialPriceRequests,
        visitPlans: this.visitPlans,
        planLines: this.planLines,
        userSettings: this.userSettings,
        suggestions: this.suggestions,
        vouchers: this.vouchers,
        voucherEligibility: this.voucherEligibility,
        supPlans: this.supPlans,
        kpis: this.kpis,
      };
      localStorage.setItem('app_data', JSON.stringify(snapshot));
    } catch (e) {
      console.error("Failed to save data", e);
    }
  }

  load() {
    try {
      const saved = localStorage.getItem('app_data');
      if (saved) {
        const rawParsed: unknown = JSON.parse(saved);
        if (!isRecord(rawParsed)) {
          throw new Error('Invalid app_data shape');
        }
        const parsed = rawParsed as Record<string, unknown>;
        // Merge or replace? Let's replace mutable data
        this.customers = asArray<Customer>(parsed.customers, CUSTOMERS);
        this.tasks = asArray<Task>(parsed.tasks, TASKS).map((task: Task) => ({
          ...task,
          status: normalizeTaskStatus(task.status),
        }));
        this.visits = asArray<Visit>(parsed.visits, VISITS).map((visit: Visit) => ({
          ...visit,
          status: normalizeVisitStatus(visit.status),
          visit_stage: visit.visit_stage ? normalizeVisitStage(visit.visit_stage) : visit.visit_stage,
        }));
        this.orders = asArray<OrderRequest>(parsed.orders, ORDER_REQUESTS).map((order: OrderRequest) => ({
          ...order,
          status: normalizeOrderStatus(order.status),
        }));
        this.plans = asArray<WeeklyPlan>(parsed.plans, WEEKLY_PLANS).map((plan: WeeklyPlan) => ({
          ...plan,
          status: normalizeWeeklyPlanStatus(plan.status),
        }));
        this.carts = asRecord<Record<string, CartItem[]>>(parsed.carts, {});
        this.specialPriceRequests = asArray<SpecialPriceRequest>(parsed.specialPriceRequests, []).map((request: SpecialPriceRequest) => ({
          ...request,
          status: normalizeSpecialPriceRequestStatus(request.status),
        }));
        this.visitPlans = asArray<Plan>(parsed.visitPlans, PLANS).map((plan: Plan) => ({
          ...plan,
          status: normalizePlanStatus(plan.status),
        }));
        this.planLines = asArray<PlanLine>(parsed.planLines, PLAN_LINES);
        this.userSettings = asArray<UserSettings>(parsed.userSettings, this.userSettings);
        this.suggestions = asArray<Suggestion>(parsed.suggestions, SUGGESTIONS);
        this.vouchers = asArray<Voucher>(parsed.vouchers, VOUCHERS);
        this.voucherEligibility = asArray<VoucherEligibility>(parsed.voucherEligibility, VOUCHER_ELIGIBILITY);
        this.supPlans = asArray<any>(parsed.supPlans, this.supPlans);
        this.kpis = asArray<KPISaleMonth>(parsed.kpis, KPIS);
      }
    } catch (e) {
      console.error("Failed to load data", e);
    }
  }

  // --- Accessors ---

  getVisibleCustomers(currentUser: User) {
    return getVisibleCustomers(this.customers, currentUser);
  }

  addCustomer(customer: Customer) {
    this.customers.push(customer);
    this.save();
  }

  updateCustomer(customer: Customer) {
    const idx = this.customers.findIndex(c => c.id === customer.id);
    if (idx >= 0) {
      this.customers[idx] = customer;
      this.save();
    }
  }

  getUsers() { return this.users; }

  getUserSettings(userId: string): UserSettings {
    return this.userSettings.find(s => s.user_id === userId) || { user_id: userId, language: 'VI' };
  }

  setUserLanguage(userId: string, lang: Lang) {
    const existing = this.userSettings.find(s => s.user_id === userId);
    if (existing) {
      existing.language = lang;
    } else {
      this.userSettings.push({ user_id: userId, language: lang });
    }
    this.save();
  }

  getCustomersBySale(saleId: string) {
    return this.customers.filter(c => c.owner_sale_id === saleId && c.status === 'Active');
  }

  getCustomerById(id: string) {
    return this.customers.find(c => c.id === id);
  }

  getAllActiveCustomers() {
    return this.customers.filter(c => c.status === 'Active');
  }

  getTasksBySale(saleId: string) {
    return this.tasks.filter(t => t.sale_id === saleId);
  }

  getTasksByCustomer(saleId: string, customerId: string) {
    return this.tasks.filter(t => t.sale_id === saleId && t.customer_id === customerId);
  }

  addTask(task: Task) {
    this.tasks.push(task);
    this.save();
  }

  updateTask(task: Task) {
    const idx = this.tasks.findIndex(t => t.id === task.id);
    if (idx >= 0) {
      this.tasks[idx] = task;
      this.save();
    }
  }

  getVisitsBySale(saleId: string) {
    return this.visits.filter(v => v.sale_id === saleId);
  }

  getVisitsByCustomer(saleId: string, customerId: string) {
    return this.visits.filter(v => v.sale_id === saleId && v.customer_id === customerId);
  }

  addVisit(visit: Visit) {
    this.visits.push(visit);
    this.save();
  }

  updateVisit(visit: Visit) {
    const idx = this.visits.findIndex(v => v.id === visit.id);
    if (idx >= 0) {
      this.visits[idx] = visit;
      this.save();
    }
  }

  getOrdersBySale(saleId: string) {
    return this.orders.filter(o => o.sale_id === saleId);
  }

  getOrdersByCustomer(saleId: string, customerId: string) {
    return this.orders.filter(o => o.sale_id === saleId && o.customer_id === customerId);
  }

  addOrder(order: OrderRequest) {
    this.orders.push(order);
    this.save();
  }

  getKPI(saleId: string, month: string) {
    return this.kpis.find(k => k.sale_id === saleId && k.month === month);
  }

  getWeeklyPlansByStatus(status: string) {
    return this.plans.filter(p => p.status === status);
  }

  getAllWeeklyPlans() {
    return this.plans;
  }

  getProducts() {
    return this.products;
  }

  getStockStatus(warehouseId: string, productId: string) {
    // Legacy support or aggregate
    // For now, return 'In' if any UOM has stock
    return 'In';
  }

  getStockQty(warehouseId: string, productId: string, uomCode: string) {
    return this.stockUomSnapshots[`${warehouseId}_${productId}_${uomCode}`] || 0;
  }

  getCart(saleId: string, customerId: string) {
    return this.carts[`${saleId}_${customerId}`] || [];
  }

  updateCart(saleId: string, customerId: string, items: CartItem[]) {
    this.carts[`${saleId}_${customerId}`] = items;
    this.save();
  }

  clearCart(saleId: string, customerId: string) {
    delete this.carts[`${saleId}_${customerId}`];
    this.save();
  }

  addSpecialPriceRequest(req: SpecialPriceRequest) {
    this.specialPriceRequests.push(req);
    this.save();
  }

  updateSpecialPriceRequest(reqId: string, status: 'Approved' | 'Rejected') {
    const idx = this.specialPriceRequests.findIndex(r => r.id === reqId);
    if (idx >= 0) {
      this.specialPriceRequests[idx].status = status;
      this.save();
    }
  }

  getSpecialPriceRequests() {
    return this.specialPriceRequests;
  }

  // --- Sup Accessors ---

  getSalesBySup(supId: string) {
    // In a real app, we'd check provinces or hierarchy.
    // Here we just return all sales for simplicity as Sup1 covers both provinces.
    return this.users.filter(u => u.role === 'SALE');
  }

  getSuggestionsByCustomer(customerId: string) {
    return this.suggestions.filter(s => s.customer_id === customerId);
  }

  getEligibleVouchers(customerId: string) {
    const todayStr = todayVNDate();
    return this.vouchers
      .filter(v => v.is_active)
      .filter(v => todayStr >= v.start_date && todayStr <= v.end_date)
      .filter(v =>
        this.voucherEligibility.some(e =>
          e.voucher_id === v.id &&
          e.customer_id === customerId &&
          e.status === 'Eligible'
        )
      );
  }

  getVoucherEligibilityNote(voucherId: string, customerId: string) {
    const eligibility = this.voucherEligibility.find(e => e.voucher_id === voucherId && e.customer_id === customerId);
    return eligibility?.note;
  }

  // --- Plans ---
  getPlansBySale(saleId: string) {
    return this.visitPlans.filter(p => p.sale_id === saleId).sort((a, b) => b.plan_date.localeCompare(a.plan_date));
  }

  getPlanLines(planId: string) {
    return this.planLines.filter(pl => pl.plan_id === planId);
  }

  addPlan(plan: Plan, lines: PlanLine[]) {
    this.visitPlans.push(plan);
    this.planLines.push(...lines);
    this.save();
  }

  removePlanLine(lineId: string) {
    this.planLines = this.planLines.filter(pl => pl.id !== lineId);
    this.save();
  }

  getSupPlans() {
    return this.supPlans;
  }

  addSupPlan(plan: any) {
    this.supPlans.push(plan);
    this.save();
  }

  updateWeeklyPlanStatus(planId: string, status: 'Approved' | 'Rejected') {
    const idx = this.plans.findIndex(p => p.id === planId);
    if (idx >= 0) {
      this.plans[idx].status = status;
      this.save();
    }
  }
}

export const db = new DataStore();
