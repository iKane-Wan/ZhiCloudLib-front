<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { ElRow, ElCol, ElCard, ElButton, ElIcon, ElAvatar, ElTag } from 'element-plus';
import { bookApi, borrowRecordApi } from '../api';
import { useUserStore } from '../store/user';
import { BORROW_STATUS_OPTIONS } from '../types';
import type { Book, BorrowRecord } from '../types';

const userStore = useUserStore();

/**
 * 加载状态
 */
const loading = ref(false);

/**
 * 统计数据
 */
const stats = ref({
  totalBooks: 0,
  borrowedBooks: 0,
  availableBooks: 0,
});

/**
 * 图书列表
 */
const bookList = ref<Book[]>([]);

/**
 * 借阅记录列表
 */
const borrowRecords = ref<BorrowRecord[]>([]);

/**
 * 快速操作菜单
 */
const quickActions = [
  { title: '图书管理', path: '/books', icon: 'Reading', color: '#165DFF' },
  { title: '分类管理', path: '/categories', icon: 'FolderOpened', color: '#00B42A' },
  { title: '借阅记录', path: '/borrowRecords', icon: 'Document', color: '#F7BA2A' },
];

/**
 * 获取统计数据
 */
const fetchStats = async () => {
  loading.value = true;
  try {
    // 获取图书列表
    const bookRes = await bookApi.getBooks({ pageNow: 1, pageSize: 1000 });
    bookList.value = bookRes.data;

    // 计算统计数据
    stats.value.totalBooks = bookRes.data.reduce((sum: number, book: Book) => sum + (book.totalNum || 0), 0);
    stats.value.availableBooks = bookRes.data.reduce((sum: number, book: Book) => sum + (book.availableNum || 0), 0);

    // 获取借阅记录
    const borrowRes = await borrowRecordApi.getBorrowRecords({ pageNow: 1, pageSize: 1000 });
    borrowRecords.value = borrowRes.data;

    // 计算外借数量（借阅中 + 超期）
    const borrowedCount = borrowRes.data.filter(
      (r: BorrowRecord) => r.borrowStatus === 1 || r.borrowStatus === 3
    ).length;
    stats.value.borrowedBooks = borrowedCount;

  } catch (error) {
    console.error('获取统计数据失败:', error);
  } finally {
    loading.value = false;
  }
};

/**
 * 获取最近借阅记录
 */
const recentRecords = computed(() => {
  return borrowRecords.value
    .slice()
    .sort((a, b) => new Date(b.borrowTime || '').getTime() - new Date(a.borrowTime || '').getTime())
    .slice(0, 5);
});

/**
 * 获取图书名称
 */
const getBookName = (bookId?: number) => {
  if (!bookId) return '-';
  const book = bookList.value.find(b => b.bookId === bookId);
  return book?.bookName || '-';
};

/**
 * 获取借阅状态标签
 */
const getStatusTag = (status?: number) => {
  const option = BORROW_STATUS_OPTIONS.find(o => o.value === status);
  return option || { label: '未知', type: 'info', color: '#909399' };
};

/**
 * 获取当前时间问候语
 */
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return '早上好';
  if (hour < 18) return '下午好';
  return '晚上好';
});

onMounted(() => {
  fetchStats();
});
</script>

<template>
  <div class="dashboard">
    <!-- 欢迎区域 -->
    <el-card class="welcome-card" shadow="never">
      <div class="welcome-content">
        <el-avatar :size="64" class="welcome-avatar">
          <el-icon :size="32"><User /></el-icon>
        </el-avatar>
        <div class="welcome-text">
          <h2>{{ greeting }}，{{ userStore.userInfo?.phone || '管理员' }}</h2>
          <p>欢迎使用智图云图书馆管理系统，祝您工作愉快！</p>
        </div>
      </div>
    </el-card>

    <!-- 统计卡片区域 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background-color: #E8F3FF; color: #165DFF;">
            <el-icon :size="32"><Reading /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">书籍总数</div>
            <div class="stat-value" :style="{ color: '#165DFF' }">{{ stats.totalBooks }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background-color: #FFF7E8; color: #F7BA2A;">
            <el-icon :size="32"><Collection /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">外借数量</div>
            <div class="stat-value" :style="{ color: '#F7BA2A' }">{{ stats.borrowedBooks }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background-color: #E8FFEA; color: #00B42A;">
            <el-icon :size="32"><Check /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-label">剩余可借</div>
            <div class="stat-value" :style="{ color: '#00B42A' }">{{ stats.availableBooks }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 功能导航和最近借阅 -->
    <el-row :gutter="20" class="content-row">
      <!-- 功能导航 -->
      <el-col :span="12">
        <el-card class="actions-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Menu /></el-icon>
                功能导航
              </span>
            </div>
          </template>
          <el-row :gutter="16">
            <el-col :span="8" v-for="action in quickActions" :key="action.path">
              <router-link :to="action.path" class="action-link">
                <div class="action-card" :style="{ '--action-color': action.color }">
                  <div class="action-icon" :style="{ backgroundColor: action.color + '20', color: action.color }">
                    <el-icon :size="28"><component :is="action.icon" /></el-icon>
                  </div>
                  <p class="action-title">{{ action.title }}</p>
                </div>
              </router-link>
            </el-col>
          </el-row>
        </el-card>
      </el-col>

      <!-- 最近借阅 -->
      <el-col :span="12">
        <el-card class="records-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Document /></el-icon>
                最近借阅
              </span>
              <el-button type="primary" link @click="fetchStats" :loading="loading">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </template>
          <div class="records-list">
            <div v-if="recentRecords.length === 0" class="empty-text">
              暂无借阅记录
            </div>
            <div
              v-for="record in recentRecords"
              :key="record.recordId"
              class="record-item"
            >
              <div class="record-info">
                <span class="record-book">{{ getBookName(record.bookId) }}</span>
                <span class="record-time">{{ record.borrowTime }}</span>
              </div>
              <el-tag
                :type="getStatusTag(record.borrowStatus).type as any"
                size="small"
                :style="{ backgroundColor: getStatusTag(record.borrowStatus).color + '20', borderColor: getStatusTag(record.borrowStatus).color, color: getStatusTag(record.borrowStatus).color }"
              >
                {{ getStatusTag(record.borrowStatus).label }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0;
}

/* 欢迎卡片 */
.welcome-card {
  margin-bottom: 20px;
  background: linear-gradient(135deg, #165DFF 0%, #6B92F2 100%);
  border: none;
}

.welcome-card :deep(.el-card__body) {
  padding: 24px;
}

.welcome-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.welcome-avatar {
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.welcome-text h2 {
  margin: 0 0 8px 0;
  color: #fff;
  font-size: 20px;
  font-weight: 600;
}

.welcome-text p {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

/* 统计卡片 */
.stats-row {
  margin-bottom: 20px;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #4E5969;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  line-height: 1;
}

/* 内容区域 */
.content-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1D2129;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 功能导航 */
.actions-card {
  height: 100%;
}

.action-link {
  text-decoration: none;
}

.action-card {
  text-align: center;
  padding: 20px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #fff;
  border: 1px solid #E5E6EB;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border-color: var(--action-color);
}

.action-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
}

.action-title {
  margin: 0;
  color: #1D2129;
  font-size: 14px;
  font-weight: 500;
}

/* 最近借阅 */
.records-card {
  height: 100%;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-text {
  text-align: center;
  color: #86909C;
  padding: 40px 0;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #F7F8FA;
  border-radius: 8px;
}

.record-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-book {
  font-size: 14px;
  color: #1D2129;
  font-weight: 500;
}

.record-time {
  font-size: 12px;
  color: #86909C;
}
</style>
