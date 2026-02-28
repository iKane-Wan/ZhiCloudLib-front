<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useUserStore } from './store/user';
import { ElContainer, ElHeader, ElAside, ElMain, ElMenu, ElMenuItem, ElButton, ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus';
import { THEME_COLORS } from './types';

const route = useRoute();
const userStore = useUserStore();

/**
 * 判断是否为登录页面
 */
const isLoginPage = computed(() => route.path === '/login');

/**
 * 处理退出登录
 */
const handleLogout = () => {
  userStore.logout();
};

/**
 * 菜单项配置
 */
const menuItems = [
  { path: '/', title: '控制台', icon: 'House' },
  { path: '/books', title: '图书管理', icon: 'Reading' },
  { path: '/categories', title: '分类管理', icon: 'FolderOpened' },
  { path: '/borrowRecords', title: '借阅记录', icon: 'Document' },
];

/**
 * 获取当前激活的菜单项
 */
const activeMenu = computed(() => route.path);
</script>

<template>
  <!-- 登录页面布局 -->
  <div v-if="isLoginPage" class="login-layout">
    <router-view />
  </div>

  <!-- 管理系统布局：顶部导航栏 + 左侧侧边栏 + 主内容区 -->
  <el-container v-else class="layout-container">
    <!-- 顶部导航栏 -->
    <el-header class="header" height="60px">
      <div class="header-left">
        <div class="logo">
          <el-icon :size="28" color="#fff"><Reading /></el-icon>
          <span class="logo-text">智图云管理系统</span>
        </div>
      </div>
      <div class="header-right">
        <el-dropdown @command="handleLogout" trigger="click">
          <el-button type="primary" text class="user-btn">
            <el-icon><User /></el-icon>
            <span class="user-name">{{ userStore.userInfo?.phone || '用户' }}</span>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="main-container">
      <!-- 左侧侧边栏 -->
      <el-aside width="200px" class="aside">
        <el-menu
          :default-active="activeMenu"
          router
          class="menu"
          background-color="#fff"
          text-color="#4E5969"
          active-text-color="#165DFF"
        >
          <el-menu-item
            v-for="item in menuItems"
            :key="item.path"
            :index="item.path"
            :class="{ 'is-active': activeMenu === item.path }"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
/* 登录页面布局 */
.login-layout {
  height: 100vh;
  width: 100vw;
}

/* 管理系统整体布局 */
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.header {
  background-color: v-bind('THEME_COLORS.primary');
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-text {
  color: #fff;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 2px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-btn {
  color: #fff;
  font-size: 14px;
}

.user-btn:hover {
  color: rgba(255, 255, 255, 0.8);
}

.user-name {
  margin: 0 4px;
}

/* 主容器 */
.main-container {
  flex: 1;
  height: calc(100vh - 60px);
  overflow: hidden;
}

/* 左侧侧边栏 */
.aside {
  background-color: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
  z-index: 99;
}

.menu {
  border-right: none;
  /* height: 100%; */
}

.menu :deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 8px;
  border-radius: 4px;
}

.menu :deep(.el-menu-item:hover) {
  background-color: #f5f7fa;
}

.menu :deep(.el-menu-item.is-active) {
  background-color: v-bind('THEME_COLORS.menu.activeBg');
  color: v-bind('THEME_COLORS.menu.activeText');
  font-weight: 500;
}

/* 主内容区 */
.main {
  background-color: #F2F3F5;
  padding: 20px;
  overflow-y: auto;
}

/* 滚动条样式 */
.main::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.main::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.main::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.main::-webkit-scrollbar-track {
  background: #f1f1f1;
}
</style>
