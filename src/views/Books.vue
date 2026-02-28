<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import {
  ElTable, ElTableColumn, ElButton, ElInput, ElSelect, ElOption,
  ElPagination, ElDialog, ElForm, ElFormItem, ElMessage, ElMessageBox,
  ElTag, ElInputNumber, ElDatePicker, ElTooltip
} from 'element-plus';
import { bookApi, categoryApi } from '../api';
import { BOOK_STATUS_OPTIONS } from '../types';
import type { Book, BookCategory, FormInstance, FormRules } from '../types';

/**
 * 图书列表数据
 */
const bookList = ref<Book[]>([]);

/**
 * 分类列表数据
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
 * 弹窗显示状态
 */
const dialogVisible = ref(false);

/**
 * 弹窗标题
 */
const dialogTitle = ref('');

/**
 * 是否为编辑模式
 */
const isEdit = ref(false);

/**
 * 是否为查看模式
 */
const isView = ref(false);

/**
 * 图书表单数据
 */
const bookForm = ref<Book>({
  bookId: undefined,
  bookIsbn: '',
  bookName: '',
  author: '',
  publisher: '',
  publishDate: '',
  categoryId: undefined,
  subCategory: '',
  bookStatus: 1,
  totalNum: 1,
  availableNum: 1,
  price: 0,
  coverUrl: '',
  introduction: '',
});

/**
 * 表单引用
 */
const formRef = ref<FormInstance>();

/**
 * 表单验证规则
 */
const formRules: FormRules = {
  bookName: [
    { required: true, message: '请输入图书名称', trigger: 'blur' },
    { min: 1, max: 100, message: '图书名称长度在1-100个字符', trigger: 'blur' },
  ],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' },
    { min: 1, max: 50, message: '作者姓名长度在1-50个字符', trigger: 'blur' },
  ],
  bookIsbn: [
    { required: true, message: '请输入ISBN', trigger: 'blur' },
    { pattern: /^[\d-]{10,17}$/, message: 'ISBN格式不正确', trigger: 'blur' },
  ],
  publisher: [
    { max: 100, message: '出版社名称长度不能超过100个字符', trigger: 'blur' },
  ],
  totalNum: [
    { required: true, message: '请输入总馆藏数', trigger: 'blur' },
    { type: 'number', min: 0, message: '总馆藏数必须大于等于0', trigger: 'blur' },
  ],
  availableNum: [
    { required: true, message: '请输入可借数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '可借数量必须大于等于0', trigger: 'blur' },
  ],
};

/**
 * 获取图书列表
 */
const fetchBooks = async () => {
  loading.value = true;
  try {
    const res = await bookApi.getBooks(queryParams);
    bookList.value = res.data;
    total.value = res.total;
  } catch (error) {
    console.error('获取图书列表失败:', error);
  } finally {
    loading.value = false;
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
  fetchBooks();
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
  fetchBooks();
};

/**
 * 页码改变事件
 */
const handlePageChange = (page: number) => {
  queryParams.pageNow = page;
  fetchBooks();
};

/**
 * 每页条数改变事件
 */
const handleSizeChange = (size: number) => {
  queryParams.pageSize = size;
  queryParams.pageNow = 1;
  fetchBooks();
};

/**
 * 新增图书
 */
const handleAdd = () => {
  dialogTitle.value = '新增图书';
  isEdit.value = false;
  isView.value = false;
  bookForm.value = {
    bookId: undefined,
    bookIsbn: '',
    bookName: '',
    author: '',
    publisher: '',
    publishDate: '',
    categoryId: undefined,
    subCategory: '',
    bookStatus: 1,
    totalNum: 1,
    availableNum: 1,
    price: 0,
    coverUrl: '',
    introduction: '',
  };
  dialogVisible.value = true;
};

/**
 * 编辑图书
 */
const handleEdit = async (row: Book) => {
  dialogTitle.value = '编辑图书';
  isEdit.value = true;
  isView.value = false;
  try {
    const res = await bookApi.getBookById(row.bookId!);
    bookForm.value = { ...res };
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取图书详情失败');
  }
};

/**
 * 查看图书详情
 */
const handleView = async (row: Book) => {
  dialogTitle.value = '图书详情';
  isEdit.value = false;
  isView.value = true;
  try {
    const res = await bookApi.getBookById(row.bookId!);
    bookForm.value = { ...res };
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取图书详情失败');
  }
};

/**
 * 删除图书
 */
const handleDelete = async (row: Book) => {
  try {
    await ElMessageBox.confirm('确定要删除该图书吗？删除前请确认没有未归还的借阅记录。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await bookApi.deleteBook(row.bookId!);
    ElMessage.success('删除成功');
    fetchBooks();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

/**
 * 提交表单
 */
const submitForm = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  try {
    if (isEdit.value) {
      await bookApi.updateBook(bookForm.value);
      ElMessage.success('更新成功');
    } else {
      await bookApi.addBook(bookForm.value);
      ElMessage.success('新增成功');
    }
    dialogVisible.value = false;
    fetchBooks();
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败');
  }
};

/**
 * 获取状态标签
 */
const getStatusTag = (status?: number) => {
  const option = BOOK_STATUS_OPTIONS.find(o => o.value === status);
  return option || { type: 'info', label: '未知' };
};

/**
 * 获取分类名称
 */
const getCategoryName = (categoryId?: number) => {
  if (!categoryId) return '-';
  const category = categories.value.find(c => c.categoryId === categoryId);
  return category?.categoryName || '-';
};

onMounted(() => {
  fetchBooks();
  fetchCategories();
});
</script>

<template>
  <div class="books-page">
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
        <el-form-item label="子分类">
          <el-input v-model="queryParams.subCategory" placeholder="请输入子分类" clearable />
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
          <span class="card-title">图书列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增图书
          </el-button>
        </div>
      </template>
      <el-table :data="bookList" v-loading="loading" stripe border>
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="bookIsbn" label="ISBN" width="140" show-overflow-tooltip />
        <el-table-column prop="bookName" label="图书名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="100" show-overflow-tooltip />
        <el-table-column prop="publisher" label="出版社" width="120" show-overflow-tooltip />
        <el-table-column label="简介" width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <el-tooltip v-if="row.introduction" :content="row.introduction" placement="top" :show-after="500">
              <span class="introduction-text">{{ row.introduction }}</span>
            </el-tooltip>
            <span v-else class="no-introduction">-</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            {{ getCategoryName(row.categoryId) }}
          </template>
        </el-table-column>
        <el-table-column prop="bookStatus" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.bookStatus).type as any" size="small">
              {{ getStatusTag(row.bookStatus).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalNum" label="总馆藏" width="80" align="center" />
        <el-table-column prop="availableNum" label="可借" width="80" align="center" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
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

    <!-- 新增/编辑/查看弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="bookForm"
        :rules="formRules"
        label-width="100px"
        :disabled="isView"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ISBN" prop="bookIsbn">
              <el-input v-model="bookForm.bookIsbn" placeholder="请输入ISBN" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="图书名称" prop="bookName">
              <el-input v-model="bookForm.bookName" placeholder="请输入图书名称" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input v-model="bookForm.author" placeholder="请输入作者" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出版社">
              <el-input v-model="bookForm.publisher" placeholder="请输入出版社" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出版日期">
              <el-date-picker
                v-model="bookForm.publishDate"
                type="date"
                placeholder="选择出版日期"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="图书状态">
              <el-select v-model="bookForm.bookStatus" placeholder="请选择状态" style="width: 100%;">
                <el-option
                  v-for="opt in BOOK_STATUS_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类">
              <el-select v-model="bookForm.categoryId" placeholder="请选择分类" clearable style="width: 100%;">
                <el-option
                  v-for="cat in categories"
                  :key="cat.categoryId"
                  :label="cat.categoryName"
                  :value="cat.categoryId!"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="子分类">
              <el-input v-model="bookForm.subCategory" placeholder="请输入子分类" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="总馆藏数" prop="totalNum">
              <el-input-number v-model="bookForm.totalNum" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可借数" prop="availableNum">
              <el-input-number v-model="bookForm.availableNum" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="定价">
              <el-input-number v-model="bookForm.price" :min="0" :precision="2" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="封面URL">
              <el-input v-model="bookForm.coverUrl" placeholder="请输入封面图片URL" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="简介">
              <el-input
                v-model="bookForm.introduction"
                type="textarea"
                :rows="4"
                :disabled="isView || !isEdit"
                placeholder="AI自动生成图书简介"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">
          {{ isView ? '关闭' : '取消' }}
        </el-button>
        <el-button type="primary" @click="submitForm" v-if="!isView">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Search, Refresh, Plus, View, Edit, Delete } from '@element-plus/icons-vue';
export default {
  components: { Search, Refresh, Plus, View, Edit, Delete }
};
</script>

<style scoped>
.books-page {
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

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}

.introduction-text {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #4E5969;
  cursor: pointer;
}

.introduction-text:hover {
  color: #165DFF;
}

.no-introduction {
  color: #86909C;
}
</style>
