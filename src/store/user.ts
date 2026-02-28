import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import type { UserInfo } from '../types';

export const useUserStore = defineStore('user', () => {
  const router = useRouter();
  const token = ref<string>(sessionStorage.getItem('accessToken') || '');
  const refreshToken = ref<string>(localStorage.getItem('refreshToken') || '');
  const userInfo = ref<UserInfo | null>(null);

  const isLoggedIn = computed(() => !!token.value);

  const setToken = (newToken: string, newRefreshToken: string) => {
    token.value = newToken;
    refreshToken.value = newRefreshToken;
    sessionStorage.setItem('accessToken', newToken);
    localStorage.setItem('refreshToken', newRefreshToken);
  };

  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info;
  };

  const logout = () => {
    token.value = '';
    refreshToken.value = '';
    userInfo.value = null;
    sessionStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  };

  const initUserInfo = () => {
    const storedPhone = localStorage.getItem('userPhone');
    if (storedPhone) {
      userInfo.value = { phone: storedPhone };
    }
  };

  return {
    token,
    refreshToken,
    userInfo,
    isLoggedIn,
    setToken,
    setUserInfo,
    logout,
    initUserInfo,
  };
});
