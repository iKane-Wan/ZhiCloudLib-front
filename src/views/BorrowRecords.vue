<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue';
import {
  ElTable, ElTableColumn, ElButton, ElInput, ElSelect, ElOption,
  ElPagination, ElDialog, ElForm, ElFormItem, ElMessage, ElMessageBox,
  ElTag, ElDatePicker, ElInputNumber, ElCard, ElDescriptions, ElDescriptionsItem
} from 'element-plus';
import { borrowRecordApi, bookApi, categoryApi } from '../api';
import { useUserStore } from '../store/user';
import { BORROW_STATUS_OPTIONS } from '../types';
import type { BorrowRecord, Book, BookCategory, FormInstance, FormRules } from '../types';

const userStore = useUserStore();

/**
 * 借阅记录列表
 */
const recordList = ref<BorrowRecord[]>([]);

/**
 * 图书列表
 */
const bookList = ref<Book[]>([]);

/**
 * 分类列表
 */
const categories = ref<BookCategory[]>([]);

/**
 * 总记录数
 */
const total = ref(0);

/**
 * 加载状态
 */
const loading = ref(false);

/**
 * 查询参数
 */
const queryParams = reactive({
  pageNow: 1,
  pageSize: 10,
  bookName: '',
  author: '',
  bookIsbn: '',
  categoryId: undefined as number | undefined,
  subCategory: '',
});

/**
 * 借阅弹窗显示状态
 */
const borrowDialogVisible = ref(false);

/**
 * 续借弹窗显示状态
 */
const renewDialogVisible = ref(false);

/**
 * 详情弹窗显示状态
 */
const detailDialogVisible = ref(false);

/**
 * 当前操作记录ID
 */
const currentRecordId = ref<number | undefined>(undefined);

/**
 * 续借天数
 */
const renewDays = ref(15);

/**
 * 借阅表单数据
 */
const borrowForm = ref<BorrowRecord>({
  recordId: undefined,
  bookId: undefined,
  userId: undefined,
  borrowTime: '',
  dueTime: '',
  returnTime: '',
  borrowStatus: 1,
  fineAmount: 0,
  operator: '',
  remark: '',
});

/**
 * 当前查看的记录详情
 */
const currentRecord = ref<BorrowRecord | null>(null);

/**
 * 表单引用
 */
const borrowFormRef = ref<FormInstance>();

/**
 * 借阅表单验证规则
 */
const borrowFormRules: FormRules = {
  bookId: [
    { required: true, message: '请选择图书', trigger: 'change' },
  ],
  userId: [
    { required: true, message: '请输入用户ID', trigger: 'blur' },
    { type: 'number', min: 1, message: '用户ID必须大于0', trigger: 'blur' },
  ],
  borrowTime: [
    { required: true, message: '请选择借阅时间', trigger: 'change' },
  ],
  dueTime: [
    { required: true, message: '请选择应还时间', trigger: 'change' },
  ],
};

/**
 * 可借阅的图书列表（状态为可借且可借数量>0）
 */
const availableBooks = computed(() => {
  return bookList.value.filter(book => book.bookStatus === 1 && (book.availableNum || 0) > 0);
});

/**
 * 获取借阅记录列表
 */
const fetchRecords = async () => {
  loading.value = true;
  try {
    const res = await borrowRecordApi.getBorrowRecords(queryParams);
    recordList.value = res.data;
    total.value = res.total;
  } catch (error) {
    console.error('获取借阅记录失败:', error);
  } finally {
    loading.value = false;
  }
};

/**
 * 获取图书列表
 */
const fetchBooks = async () => {
  try {
    const res = await bookApi.getBooks({ pageNow: 1, pageSize: 1000 });
    bookList.value = res.data;
  } catch (error) {
    console.error('获取图书列表失败:', error);
  }
};

/**
 * 获取分类列表
 */
const fetchCategories = async () => {
  try {
    const res = await categoryApi.getCategories();
    categories.value = res;
  } catch (error) {
    console.error('获取分类列表失败:', error);
  }
};

/**
 * 查询按钮点击事件
 */
const handleQuery = () => {
  queryParams.pageNow = 1;
  fetchRecords();
};

/**
 * 重置按钮点击事件
 */
const handleReset = () => {
  queryParams.bookName = '';
  queryParams.author = '';
  queryParams.bookIsbn = '';
  queryParams.categoryId = undefined;
  queryParams.subCategory = '';
  queryParams.pageNow = 1;
  fetchRecords();
};

/**
 * 页码改变事件
 */
const handlePageChange = (page: number) => {
  queryParams.pageNow = page;
  fetchRecords();
};

/**
 * 每页条数改变事件
 */
const handleSizeChange = (size: number) => {
  queryParams.pageSize = size;
  queryParams.pageNow = 1;
  fetchRecords();
};

/**
 * 新增借阅
 */
const handleAdd = () => {
  const now = new Date();
  const dueDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  borrowForm.value = {
    recordId: undefined,
    bookId: undefined,
    userId: undefined,
    borrowTime: now.toISOString().slice(0, 10),
    dueTime: dueDate.toISOString().slice(0, 10),
    returnTime: '',
    borrowStatus: 1,
    fineAmount: 0,
    operator: userStore.userInfo?.phone || '',
    remark: '',
  };
  borrowDialogVisible.value = true;
};

/**
 * 查看借阅详情
 */
const handleView = async (row: BorrowRecord) => {
  try {
    const res = await borrowRecordApi.getBorrowRecordById(row.recordId!);
    currentRecord.value = res;
    detailDialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取借阅详情失败');
  }
};

/**
 * 归还图书
 */
const handleReturn = async (row: BorrowRecord) => {
  try {
    await ElMessageBox.confirm('确定要归还该图书吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await borrowRecordApi.returnBook(row.recordId!);
    ElMessage.success('归还成功');
    fetchRecords();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '归还失败');
    }
  }
};

/**
 * 续借图书
 */
const handleRenew = (row: BorrowRecord) => {
  currentRecordId.value = row.recordId;
  renewDays.value = 15;
  renewDialogVisible.value = true;
};

/**
 * 确认续借
 */
const confirmRenew = async () => {
  try {
    await borrowRecordApi.renewBook(currentRecordId.value!, renewDays.value);
    ElMessage.success('续借成功');
    renewDialogVisible.value = false;
    fetchRecords();
  } catch (error: any) {
    ElMessage.error(error.message || '续借失败');
  }
};

/**
 * 提交借阅表单
 */
const submitBorrowForm = async () => {
  const valid = await borrowFormRef.value?.validate().catch(() => false);
  if (!valid) return;

  try {
    await borrowRecordApi.addBorrowRecord(borrowForm.value);
    ElMessage.success('借阅成功');
    borrowDialogVisible.value = false;
    fetchRecords();
  } catch (error: any) {
    ElMessage.error(error.message || '借阅失败');
  }
};

/**
 * 获取状态标签
 */
const getStatusTag = (status?: number) => {
  const option = BORROW_STATUS_OPTIONS.find(o => o.value === status);
  return option || { label: '未知', type: 'info', color: '#909399' };
};

/**
 * 获取图书名称
 */
const getBookName = (bookId?: number) => {
  if (!bookId) return '-';
  const book = bookList.value.find(b => b.bookId === bookId);
  return book?.bookName || '-';
};

/**
 * 获取图书ISBN
 */
const getBookIsbn = (bookId?: number) => {
  if (!bookId) return '-';
  const book = bookList.value.find(b => b.bookId === bookId);
  return book?.bookIsbn || '-';
};

/**
 * 检查是否可以归还或续借
 */
const canReturnOrRenew = (status?: number) => {
  return status === 1 || status === 3; // 借阅中或超期
};

/**
 * 计算是否超期
 */
const isOverdue = (dueTime?: string, _returnTime?: string, status?: number) => {
  if (status === 2) return false; // 已归还
  if (!dueTime) return false;
  const due = new Date(dueTime);
  const now = new Date();
  return now > due;
};

onMounted(() => {
  fetchRecords();
  fetchBooks();
  fetchCategories();
});
</script>

<template>
  <div class="records-page">
    <!-- 查询区域 -->
    <el-card class="query-card" shadow="never">
      <el-form :inline="true" :model="queryParams" class="query-form">
        <el-form-item label="图书名称">
          <el-input v-model="queryParams.bookName" placeholder="请输入图书名称" clearable />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="queryParams.author" placeholder="请输入作者" clearable />
        </el-form-item>
        <el-form-item label="ISBN">
          <el-input v-model="queryParams.bookIsbn" placeholder="请输入ISBN" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="queryParams.categoryId" placeholder="请选择分类" clearable style="width: 160px;">
            <el-option
              v-for="cat in categories"
              :key="cat.categoryId"
              :label="cat.categoryName"
              :value="cat.categoryId!"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="card-title">借阅记录</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增借阅
          </el-button>
        </div>
      </template>
      <el-table :data="recordList" v-loading="loading" stripe border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="图书" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="book-info">
              <span class="book-name">{{ getBookName(row.bookId) }}</span>
              <span class="book-isbn">{{ getBookIsbn(row.bookId) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="userId" label="用户ID" width="80" align="center" />
        <el-table-column prop="borrowTime" label="借阅时间" width="110" align="center" />
        <el-table-column prop="dueTime" label="应还时间" width="110" align="center">
          <template #default="{ row }">
            <span :class="{ 'overdue-text': isOverdue(row.dueTime, row.returnTime, row.borrowStatus) }">
              {{ row.dueTime }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="returnTime" label="归还时间" width="110" align="center">
          <template #default="{ row }">
            {{ row.returnTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="borrowStatus" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag
              :type="getStatusTag(row.borrowStatus).type as any"
              size="small"
              :style="{
                backgroundColor: getStatusTag(row.borrowStatus).color + '20',
                borderColor: getStatusTag(row.borrowStatus).color,
                color: getStatusTag(row.borrowStatus).color
              }"
            >
              {{ getStatusTag(row.borrowStatus).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fineAmount" label="滞纳金" width="90" align="center">
          <template #default="{ row }">
            <span :class="{ 'fine-text': (row.fineAmount || 0) > 0 }">
              ¥{{ row.fineAmount || 0 }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <template v-if="canReturnOrRenew(row.borrowStatus)">
              <el-button type="success" link size="small" @click="handleReturn(row)">
                <el-icon><Check /></el-icon>
                归还
              </el-button>
              <el-button type="warning" link size="small" @click="handleRenew(row)">
                <el-icon><Timer /></el-icon>
                续借
              </el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.pageNow"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
        class="pagination"
      />
    </el-card>

    <!-- 借阅弹窗 -->
    <el-dialog
      v-model="borrowDialogVisible"
      title="新增借阅"
      width="500px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="borrowFormRef"
        :model="borrowForm"
        :rules="borrowFormRules"
        label-width="100px"
      >
        <el-form-item label="图书" prop="bookId">
          <el-select
            v-model="borrowForm.bookId"
            placeholder="请选择图书"
            filterable
            style="width: 100%;"
          >
            <el-option
              v-for="book in availableBooks"
              :key="book.bookId"
              :label="`${book.bookName} (可借: ${book.availableNum})`"
              :value="book.bookId!"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="用户ID" prop="userId">
          <el-input-number v-model="borrowForm.userId" :min="1" style="width: 100%;" />
        </el-form-item>

        <el-form-item label="借阅时间" prop="borrowTime">
          <el-date-picker
            v-model="borrowForm.borrowTime"
            type="date"
            placeholder="选择借阅日期"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>

        <el-form-item label="应还时间" prop="dueTime">
          <el-date-picker
            v-model="borrowForm.dueTime"
            type="date"
            placeholder="选择应还日期"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>

        <el-form-item label="经办人">
          <el-input v-model="borrowForm.operator" placeholder="请输入经办人" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="borrowForm.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="borrowDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBorrowForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 续借弹窗 -->
    <el-dialog
      v-model="renewDialogVisible"
      title="续借图书"
      width="400px"
      destroy-on-close
    >
      <el-form label-width="100px">
        <el-form-item label="续借天数">
          <el-input-number v-model="renewDays" :min="1" :max="90" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRenew">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="借阅详情"
      width="500px"
      destroy-on-close
    >
      <el-descriptions :column="1" border v-if="currentRecord">
        <el-descriptions-item label="记录ID">{{ currentRecord.recordId }}</el-descriptions-item>
        <el-descriptions-item label="图书名称">{{ getBookName(currentRecord.bookId) }}</el-descriptions-item>
        <el-descriptions-item label="ISBN">{{ getBookIsbn(currentRecord.bookId) }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ currentRecord.userId }}</el-descriptions-item>
        <el-descriptions-item label="借阅时间">{{ currentRecord.borrowTime }}</el-descriptions-item>
        <el-descriptions-item label="应还时间">{{ currentRecord.dueTime }}</el-descriptions-item>
        <el-descriptions-item label="归还时间">{{ currentRecord.returnTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="借阅状态">
          <el-tag
            :type="getStatusTag(currentRecord.borrowStatus).type as any"
            size="small"
            :style="{
              backgroundColor: getStatusTag(currentRecord.borrowStatus).color + '20',
              borderColor: getStatusTag(currentRecord.borrowStatus).color,
              color: getStatusTag(currentRecord.borrowStatus).color
            }"
          >
            {{ getStatusTag(currentRecord.borrowStatus).label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="滞纳金">¥{{ currentRecord.fineAmount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="经办人">{{ currentRecord.operator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ currentRecord.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Search, Refresh, Plus, View, Check, Timer } from '@element-plus/icons-vue';
export default {
  components: { Search, Refresh, Plus, View, Check, Timer }
};
</script>

<style scoped>
.records-page {
  padding: 0;
}

.query-card {
  margin-bottom: 20px;
}

.query-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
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
}

.table-card {
  margin-bottom: 20px;
}

.book-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.book-name {
  font-weight: 500;
  color: #1D2129;
}

.book-isbn {
  font-size: 12px;
  color: #86909C;
}

.overdue-text {
  color: #F53F3F;
  font-weight: 500;
}

.fine-text {
  color: #F53F3F;
  font-weight: 500;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
