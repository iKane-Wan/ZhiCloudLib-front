import type { FormInstance, FormRules } from 'element-plus';

export type { FormInstance, FormRules };

/**
 * 通用 API 响应结构
 */
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

/**
 * 分页查询结果
 */
export interface PageResult<T> {
  total: number;
  pageNow: number;
  pageSize: number;
  totalPage: number;
  data: T[];
}

/**
 * 账号密码登录请求参数
 */
export interface AccountLoginRequest {
  phone: string;
  password: string;
}

/**
 * 手机验证码登录请求参数
 */
export interface PhoneLoginRequest {
  phone: string;
  code: string;
}

/**
 * 登录响应数据
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

/**
 * 用户信息
 */
export interface UserInfo {
  phone: string;
  username?: string;
  role?: string;
  avatar?: string;
}

/**
 * 图书信息
 */
export interface Book {
  bookId?: number;
  bookIsbn?: string;
  bookName: string;
  author: string;
  publisher?: string;
  publishDate?: string;
  categoryId?: number;
  subCategory?: string;
  bookStatus?: 1 | 2 | 3 | 4;
  totalNum?: number;
  availableNum?: number;
  price?: number;
  coverUrl?: string;
  introduction?: string;
}

/**
 * 图书查询参数
 */
export interface BookQueryParams {
  pageNow?: number;
  pageSize?: number;
  bookName?: string;
  author?: string;
  bookIsbn?: string;
  categoryId?: number;
  subCategory?: string;
}

/**
 * 图书分类信息
 */
export interface BookCategory {
  categoryId?: number;
  categoryName: string;
  parentId?: number;
  sort?: number;
  description?: string;
  children?: BookCategory[];
}

/**
 * 借阅记录信息
 */
export interface BorrowRecord {
  recordId?: number;
  bookId?: number;
  userId?: number;
  borrowTime?: string;
  dueTime?: string;
  returnTime?: string;
  borrowStatus?: 1 | 2 | 3 | 4;
  fineAmount?: number;
  operator?: string;
  remark?: string;
}

/**
 * 借阅记录查询参数
 */
export interface BorrowRecordQueryParams {
  pageNow?: number;
  pageSize?: number;
  bookName?: string;
  author?: string;
  bookIsbn?: string;
  categoryId?: number;
  subCategory?: string;
}

/**
 * 控制台统计数据
 */
export interface DashboardStats {
  totalBooks: number;
  borrowedBooks: number;
  availableBooks: number;
}

/**
 * 图书状态选项
 */
export const BOOK_STATUS_OPTIONS = [
  { value: 1, label: '可借', type: 'success' },
  { value: 2, label: '借出', type: 'warning' },
  { value: 3, label: '维修', type: 'info' },
  { value: 4, label: '丢失', type: 'danger' },
] as const;

/**
 * 借阅状态选项
 */
export const BORROW_STATUS_OPTIONS = [
  { value: 1, label: '借阅中', type: 'primary', color: '#165DFF' },
  { value: 2, label: '已归还', type: 'success', color: '#00B42A' },
  { value: 3, label: '超期', type: 'danger', color: '#F53F3F' },
  { value: 4, label: '丢失', type: 'danger', color: '#F53F3F' },
] as const;

/**
 * 主题色配置
 */
export const THEME_COLORS = {
  primary: '#165DFF',
  secondary: '#6B92F2',
  success: '#00B42A',
  warning: '#F53F3F',
  neutral: {
    light: '#F2F3F5',
    medium: '#4E5969',
    dark: '#1D2129',
  },
  menu: {
    activeBg: '#E8F3FF',
    activeText: '#165DFF',
  }
} as const;
