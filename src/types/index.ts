// ============ User ============
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: 'admin' | 'member';
  messName?: string | null;
  created_at: string;
  months?: UserMonth[];
}

export interface UserMonth {
  monthId: string;
  month: number;
  year: number;
  isAdmin: boolean;
}

// ============ Auth ============
export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email?: string;
  password: string;
  phone?: string;
  messName: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ============ Month ============
export interface MessMonth {
  id: string;
  month: number;
  year: number;
  created_by: string;
  created_at: string;
  is_closed?: boolean;
  closed_at?: string;
  isAdmin?: boolean;      // computed: created_by === current user
  userRole?: 'admin' | 'member';
  member_count?: number;
  members?: MonthMember[];
}

export interface MonthMember {
  id: string;           // user.id
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: 'admin' | 'member';
  rent: number;
  isActive: boolean;
  addedAt: string;
}

// ============ Meal ============
export interface Meal {
  id: string;
  month_id: string;
  user_id: string;
  user_name?: string;
  user_phone?: string;
  user_email?: string;
  user_role?: 'admin' | 'member';
  is_active?: boolean;
  date: string;
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  breakfast_qty: number;
  lunch_qty: number;
  dinner_qty: number;
}

export interface MealDay {
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
  breakfast_qty: number;
  lunch_qty: number;
  dinner_qty: number;
}

export interface MemberMealGrid {
  userId: string;
  name: string;
  phone?: string;
  email?: string;
  role: 'admin' | 'member';
  isActive: boolean;
  meals: Record<string, MealDay>; // key = "2026-04-10"
}

export interface MonthGrid {
  members: MemberMealGrid[];
}

export interface MealSummary {
  total_breakfast: number;
  total_lunch: number;
  total_dinner: number;
  total_meals: number;
}

export interface GroupMealSummary {
  user_id: string;
  user_name: string;
  user_phone?: string;
  user_email?: string;
  user_role: 'admin' | 'member';
  total_breakfast: number;
  total_lunch: number;
  total_dinner: number;
  total_meals: number;
}

// ============ Expense ============
export type ExpenseCategory = 'bazaar' | 'utility' | 'gas' | 'cooking' | 'wifi' | 'current';

export interface Expense {
  id: string;
  month_id: string;
  added_by: string;
  added_by_name: string;
  added_by_phone?: string;
  added_by_email?: string;
  added_by_role: 'admin' | 'member';
  category: ExpenseCategory;
  amount: number;
  description?: string;
  receipt_url?: string;
  date: string;
  created_at: string;
}

export interface ExpenseSummary {
  bazaar: number;
  utility: number;
  gas: number;
  cooking: number;
  wifi: number;
  current: number;
  total: number;
}

// ============ Payment ============
export interface Payment {
  id: string;
  month_id: string;
  user_id: string;
  user_name: string;
  user_phone?: string;
  user_email?: string;
  user_role: 'admin' | 'member';
  amount: number;
  method: string;
  note?: string;
  date: string;
  created_at: string;
}

// ============ Report ============
export interface MonthlyReportSummary {
  totalBazaar: number;
  totalUtility: number;
  totalGas: number;
  totalCooking: number;
  totalWifi: number;
  totalCurrent: number;
  totalExpenses: number;
  totalGroupMeals: number;
  costPerMeal: number;
  sharedCostPerMember: number;
  activeMembers: number;
}

export interface MemberReport {
  userId: string;
  name: string;
  phone?: string;
  email?: string;
  role: 'admin' | 'member';
  isActive: boolean;
  breakfasts: number;
  lunches: number;
  dinners: number;
  totalMeals: number;
  mealCost: number;
  sharedCost: number;
  rent: number;
  totalBill: number;
  totalPaid: number;
  balance: number;
}

export interface MonthlyReport {
  month: number;
  year: number;
  summary: MonthlyReportSummary;
  members: MemberReport[];
}

// ============ Dashboard ============
export interface DashboardStats {
  currentMonth: { month: number; year: number };
  totalExpenses: number;
  totalBazaar: number;
  todayMeals: { breakfasts: number; lunches: number; dinners: number };
  overallMeals: { breakfasts: number; lunches: number; dinners: number };
  members: { total: number; active: number };
  totalPayments: number;
  recentExpenses: Expense[];
}

// ============ Activity Log ============
export interface ActivityLog {
  id: string;
  month_id: string;
  user_id: string;
  user_name: string;
  user_phone?: string;
  user_email?: string;
  action: 'add' | 'update' | 'delete';
  entity: string;
  description: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface ActivityLogsResponse {
  logs: ActivityLog[];
  total: number;
}

// ============ API ============
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: { field: string; message: string }[];
}
