import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import router from '../router';
import type { ApiResponse } from '../types';

const baseURL = '/api';

/**
 * 创建 axios 实例
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 请求拦截器 - 添加认证信息
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = sessionStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (accessToken) {
      config.headers['Authorization'] = accessToken;
    }
    if (refreshToken) {
      config.headers['Refresh-Token'] = refreshToken;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器 - 处理错误和 token 刷新
 */
axiosInstance.interceptors.response.use(
  async (response: AxiosResponse<ApiResponse>) => {
    const res = response.data;

    // 请求成功
    if (res.code === 200 || res.code === 0) {
      return response;
    }

    // Token 过期，需要刷新
    if (res.code === 4002) {
      const newAccessToken = response.headers['access_token'];
      if (newAccessToken) {
        sessionStorage.setItem('accessToken', newAccessToken);
        const originalRequest = response.config;
        // 更新请求头并重试
        originalRequest.headers['Authorization'] = newAccessToken;
        return await axiosInstance(originalRequest);
      } else {
        ElMessage.error('用户登录已过期');
        sessionStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        router.push('/login');
        return Promise.reject(new Error(res.msg || '用户登录已过期'));
      }
    }

    // 未授权，跳转到登录页
    if (res.code === 401) {
      ElMessage.error('登录已过期，请重新登录');
      sessionStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      router.push('/login');
      return Promise.reject(new Error(res.msg || '登录已过期'));
    }

    // 其他错误
    ElMessage.error(res.msg || '请求失败');
    return Promise.reject(new Error(res.msg || '请求失败'));
  },
  async (error) => {
    if (error.response?.status === 401) {
      ElMessage.error('登录已过期，请重新登录');
      sessionStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      router.push('/login');
    } else {
      ElMessage.error(error.message || '网络异常');
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

/**
 * 通用请求方法
 * @param config - axios 请求配置
 * @returns 响应数据
 */
export const request = async <T = any>(config: AxiosRequestConfig): Promise<T> => {
  const response = await axiosInstance<ApiResponse<T>>(config);
  return response.data.data;
};
