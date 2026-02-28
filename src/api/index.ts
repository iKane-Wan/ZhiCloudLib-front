import { request } from './axios';
import type {
  AccountLoginRequest,
  LoginResponse,
  Book,
  BookCategory,
  BorrowRecord,
  PageResult,
  BookQueryParams,
  BorrowRecordQueryParams,
  DashboardStats
} from '../types';

/**
 * 认证相关 API
 */
export const authApi = {
  /**
   * 账号密码登录
   * @param data - 登录参数
   * @returns 登录响应
   */
  accountLogin: (data: AccountLoginRequest) => request<LoginResponse>({
    url: '/user/auth/accountLogin',
    method: 'POST',
    data,
  }),

  /**
   * 手机验证码登录
   * @param phone - 手机号
   * @param code - 验证码
   * @returns 登录响应
   */
  phoneLogin: (phone: string, code: string) => request<LoginResponse>({
    url: `/user/auth/phoneLogin/${phone}`,
    method: 'POST',
    params: { code },
  }),

  /**
   * 获取手机验证码
   * @param phone - 手机号
   * @returns 验证码
   */
  getPhoneCode: (phone: string) => request<string>({
    url: '/user/auth/phone/code',
    method: 'GET',
    params: { phone },
  }),

  /**
   * 用户注册
   * @param data - 注册参数
   * @returns 注册结果
   */
  register: (data: { phone: string; password: string }) => request<string>({
    url: '/user/register',
    method: 'POST',
    data,
  }),
};

/**
 * 图书相关 API
 */
export const bookApi = {
  /**
   * 分页查询图书列表
   * @param params - 查询参数
   * @returns 分页结果
   */
  getBooks: (params?: BookQueryParams) => request<PageResult<Book>>({
    url: '/book',
    method: 'GET',
    params,
  }),

  /**
   * 获取图书详情
   * @param id - 图书ID
   * @returns 图书详情
   */
  getBookById: (id: number) => request<Book>({
    url: `/book/${id}`,
    method: 'GET',
  }),

  /**
   * 添加图书
   * @param data - 图书数据
   * @returns 操作结果
   */
  addBook: (data: Book) => request<string>({
    url: '/book',
    method: 'POST',
    data,
  }),

  /**
   * 更新图书
   * @param data - 图书数据
   * @returns 操作结果
   */
  updateBook: (data: Book) => request<string>({
    url: '/book',
    method: 'PUT',
    data,
  }),

  /**
   * 删除图书
   * @param id - 图书ID
   * @returns 操作结果
   */
  deleteBook: (id: number) => request<string>({
    url: `/book/${id}`,
    method: 'DELETE',
  }),
};

/**
 * 图书分类相关 API
 */
export const categoryApi = {
  /**
   * 查询所有图书分类
   * @returns 分类列表
   */
  getCategories: () => request<BookCategory[]>({
    url: '/book/category',
    method: 'GET',
  }),

  /**
   * 获取图书分类详情
   * @param id - 分类ID
   * @returns 分类详情
   */
  getCategoryById: (id: number) => request<BookCategory>({
    url: `/book/category/${id}`,
    method: 'GET',
  }),

  /**
   * 添加图书分类
   * @param data - 分类数据
   * @returns 操作结果
   */
  addCategory: (data: BookCategory) => request<string>({
    url: '/book/category',
    method: 'POST',
    data,
  }),

  /**
   * 更新图书分类
   * @param data - 分类数据
   * @returns 操作结果
   */
  updateCategory: (data: BookCategory) => request<string>({
    url: '/book/category',
    method: 'PUT',
    data,
  }),

  /**
   * 删除图书分类
   * @param id - 分类ID
   * @returns 操作结果
   */
  deleteCategory: (id: number) => request<string>({
    url: `/book/category/${id}`,
    method: 'DELETE',
  }),
};

/**
 * 借阅记录相关 API
 */
export const borrowRecordApi = {
  /**
   * 分页查询借阅记录
   * @param params - 查询参数
   * @returns 分页结果
   */
  getBorrowRecords: (params?: BorrowRecordQueryParams) => request<PageResult<BorrowRecord>>({
    url: '/book/borrowRecord',
    method: 'GET',
    data: params,
  }),

  /**
   * 获取借阅记录详情
   * @param id - 记录ID
   * @returns 记录详情
   */
  getBorrowRecordById: (id: number) => request<BorrowRecord>({
    url: `/book/borrowRecord/${id}`,
    method: 'GET',
  }),

  /**
   * 借阅图书
   * @param data - 借阅数据
   * @returns 操作结果
   */
  addBorrowRecord: (data: BorrowRecord) => request<string>({
    url: '/book/borrowRecord',
    method: 'POST',
    data,
  }),

  /**
   * 归还图书
   * @param recordId - 借阅记录ID
   * @returns 操作结果
   */
  returnBook: (recordId: number) => request<string>({
    url: `/book/borrowRecord/return/${recordId}`,
    method: 'PUT',
  }),

  /**
   * 续借图书
   * @param recordId - 借阅记录ID
   * @param days - 续借天数
   * @returns 操作结果
   */
  renewBook: (recordId: number, days?: number) => request<string>({
    url: `/book/borrowRecord/renew/${recordId}`,
    method: 'PUT',
    params: { days },
  }),

  /**
   * 获取当前用户借阅记录
   * @param params - 查询参数
   * @returns 分页结果
   */
  getCurrentUserRecords: (params?: BorrowRecordQueryParams) => request<PageResult<BorrowRecord>>({
    url: '/book/borrowRecord/currentUser',
    method: 'GET',
    data: params,
  }),
};

/**
 * 控制台统计相关 API
 */
export const dashboardApi = {
  /**
   * 获取统计数据
   * @returns 统计数据
   */
  getStats: () => request<DashboardStats>({
    url: '/dashboard/stat',
    method: 'GET',
  }),
};
