export type Role = 'SALE' | 'SUP';

export interface User {
  id: string;
  name: string;
  role: Role;
  provinces: string[];
  phone?: string;
  email?: string;
  start_date?: string; // YYYY-MM-DD
  position?: string;
  department?: string;
}

export interface Customer {
  id: string;
  name: string;
  province: string;
  district: string;
  address: string;
  phone: string;
  tier: string; // Diamond, Platinum, Gold, Silver, Regular, New
  transaction_status: 'Đang giao dịch' | 'Ngừng giao dịch' | 'Mới';
  care_status: string;
  status: 'Active' | 'Suspended';
  owner_sale_id: string;
  // New fields
  current_ar_debt?: number;
  reward_next_period?: string;
  quarterly_revenue?: number;
  product_group_count?: number;
  order_count_quarter?: number;
}

export interface Task {
  id: string;
  customer_id: string;
  sale_id: string;
  title: string;
  due_date: string; // YYYY-MM-DD
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Done' | 'Đang xử lý' | 'Hoàn Thành';
  result?: 'Thành Công' | 'Không Thành Công';
  result_note?: string;
  completed_at_server?: string;
  created_at_server?: string;
}

export interface Visit {
  id: string;
  sale_id: string;
  customer_id: string;
  checkin_time: string; // ISO timestamp
  checkout_time?: string; // ISO timestamp
  status: 'Pending' | 'InProgress' | 'Completed' | 'NoMeet';
  meet_result?: 'Meet' | 'NoMeet';
  no_meet_reason?: string;
  summary?: string;
  competitor_info?: string;
  stock_info?: string;
  demand_info?: string;

  // New fields
  checkin_photo_url?: string;
  checkout_photo_url?: string;
  checkin_lat?: number;
  checkin_lng?: number;
  checkin_distance_m?: number;
  checkin_accuracy_m?: number;
  checkout_lat?: number;
  checkout_lng?: number;
  checkout_distance_m?: number;
  checkout_accuracy_m?: number;
  visit_status_detail?: string;
  visit_stage?: 'NEW' | 'CHECKED_IN' | 'STATUS_SELECTED' | 'COMPLETED';
  duration_min?: number;
}

export interface OrderRequest {
  id: string;
  sale_id: string;
  customer_id: string;
  status: 'Created' | 'Pending' | 'Approved' | 'Rejected';
  total_amount: number;
  requested_time: string; // ISO timestamp
  lines?: OrderRequestLine[]; // Optional for easier access in demo
}

export interface KPISaleMonth {
  sale_id: string;
  month: string; // YYYY-MM
  target_revenue: number;
}

export interface WeeklyPlan {
  id: string;
  sale_id: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
  week_start: string; // YYYY-MM-DD
}

export interface ProductUOM {
  product_id: string;
  uom_code: string;
  uom_name: string;
  pack_size: number;
  list_price: number;
  base_unit: boolean;
}

export interface Product {
  id: string;
  name: string;
  list_price: number;
  need_approval_price: boolean;
  spec: string; // Quy cách
  uoms?: ProductUOM[];
}

export interface StockSnapshot {
  warehouse_id: string; // 'HCM' or 'BD'
  product_id: string;
  status: 'In' | 'Low' | 'Out';
  qty_onhand?: number;
  uom_code?: string;
}

export interface CartItem {
  product_id: string;
  qty: number;
  // UOM info
  uom_code: string;
  uom_name: string;
  // Snapshots
  list_price_snapshot: number;
  net_price_snapshot: number;
  line_amount_snapshot: number;
  stock_status_snapshot: 'In' | 'Low' | 'Out';
  stock_qty_snapshot: number;
  backorder_flag: boolean;
}

export interface OrderRequestLine {
  id: string;
  request_id: string;
  product_id: string;
  qty: number;
  // UOM info
  uom_code?: string;
  uom_name?: string;
  unit_price_snapshot: number;
  line_amount_snapshot: number;
}

export interface Plan {
  id: string;
  sale_id: string;
  plan_date: string; // YYYY-MM-DD
  district: string;
  province?: string;
  note?: string;
  status: 'Chưa duyệt' | 'Đã duyệt';
  created_at_server: string;
}

export interface PlanLine {
  id: string;
  plan_id: string;
  customer_id: string;
  customer_name_snapshot: string;
  customer_address_snapshot: string;
  created_at_server: string;
}

export interface Suggestion {
  id: string;
  customer_id: string;
  suggest_bucket: 'NOT_REORDER_3M' | 'RECOMMENDED';
  product_id: string;
  product_name: string;
  spec: string;
  last_purchase_date: string;
  days_since_last_purchase: number;
  cycle_days: number;
  stock_qty: number;
  stock_uom: string;
  need_approval_price: boolean;
  default_uom_code: string;
  confidence_score: number;
  note: string;
}

export interface Voucher {
  id: string;
  code: string;
  name: string;
  description: string;
  discount_type: 'AMOUNT' | 'PERCENT';
  discount_value: number;
  max_discount_amount?: number;
  min_order_amount: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface VoucherEligibility {
  id: string;
  voucher_id: string;
  customer_id: string;
  status: 'Eligible' | 'Used' | 'Expired';
  note?: string;
}

export interface SpecialPriceRequest {
  id: string;
  sale_id: string;
  customer_id: string;
  product_id: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requested_time: string;
}
