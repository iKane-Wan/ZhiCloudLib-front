<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import {
  ElTree, ElButton, ElDialog, ElForm, ElFormItem, ElInput,
  ElInputNumber, ElMessage, ElMessageBox, ElCard, ElEmpty
} from 'element-plus';
import { categoryApi } from '../api';
import type { BookCategory, FormInstance, FormRules } from '../types';

/**
 * 分类列表数据（树形结构）
 */
const categoryTree = ref<BookCategory[]>([]);

/**
 * 扁平化的分类列表
 */
const flatCategories = ref<BookCategory[]>([]);

/**
 * 加载状态
 */
const loading = ref(false);

/**
 * 搜索关键词
 */
const searchKeyword = ref('');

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
 * 当前编辑的分类ID
 */
const currentCategoryId = ref<number | undefined>(undefined);

/**
 * 分类表单数据
 */
const categoryForm = ref<BookCategory>({
  categoryId: undefined,
  categoryName: '',
  parentId: 0,
  sort: 0,
  description: '',
});

/**
 * 表单引用
 */
const formRef = ref<FormInstance>();

/**
 * 表单验证规则
 */
const formRules: FormRules = {
  categoryName: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 50, message: '分类名称长度在1-50个字符', trigger: 'blur' },
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', min: 0, message: '排序值必须大于等于0', trigger: 'blur' },
  ],
};

/**
 * 树形组件配置
 */
const treeProps = {
  children: 'children',
  label: 'categoryName',
};

/**
 * 过滤后的分类树
 */
const filteredCategoryTree = computed(() => {
  if (!searchKeyword.value) return categoryTree.value;

  const keyword = searchKeyword.value.toLowerCase();
  const filterNode = (node: BookCategory): boolean => {
    const match = node.categoryName.toLowerCase().includes(keyword);
    if (node.children) {
      node.children = node.children.filter(filterNode);
      return match || node.children.length > 0;
    }
    return match;
  };

  return categoryTree.value.filter(filterNode);
});

/**
 * 可选的父分类列表（排除当前编辑的分类及其子分类）
 */
const parentCategoryOptions = computed(() => {
  const options: BookCategory[] = [{ categoryId: 0, categoryName: '无（顶级分类）' }];

  const filterOutCurrent = (categories: BookCategory[]): BookCategory[] => {
    return categories
      .filter(cat => cat.categoryId !== currentCategoryId.value)
      .map(cat => ({
        ...cat,
        children: cat.children ? filterOutCurrent(cat.children) : undefined,
      }));
  };

  const filtered = filterOutCurrent(categoryTree.value);
  options.push(...filtered);
  return options;
});

/**
 * 将扁平列表转换为树形结构
 */
const buildTree = (categories: BookCategory[]): BookCategory[] => {
  const map = new Map<number, BookCategory>();
  const roots: BookCategory[] = [];

  // 先创建所有节点的映射
  categories.forEach(cat => {
    map.set(cat.categoryId!, { ...cat, children: [] });
  });

  // 构建树形结构
  categories.forEach(cat => {
    const node = map.get(cat.categoryId!);
    if (cat.parentId === 0 || !map.has(cat.parentId!)) {
      roots.push(node!);
    } else {
      const parent = map.get(cat.parentId!);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node!);
      }
    }
  });

  // 按排序值排序
  const sortTree = (nodes: BookCategory[]) => {
    nodes.sort((a, b) => (a.sort || 0) - (b.sort || 0));
    nodes.forEach(node => {
      if (node.children) sortTree(node.children);
    });
  };
  sortTree(roots);

  return roots;
};

/**
 * 获取分类列表
 */
const fetchCategories = async () => {
  loading.value = true;
  try {
    const res = await categoryApi.getCategories();
    flatCategories.value = res;
    categoryTree.value = buildTree(res);
  } catch (error) {
    console.error('获取分类列表失败:', error);
  } finally {
    loading.value = false;
  }
};

/**
 * 新增分类
 */
const handleAdd = (parentId: number = 0) => {
  dialogTitle.value = '新增分类';
  isEdit.value = false;
  currentCategoryId.value = undefined;
  categoryForm.value = {
    categoryId: undefined,
    categoryName: '',
    parentId: parentId,
    sort: 0,
    description: '',
  };
  dialogVisible.value = true;
};

/**
 * 编辑分类
 */
const handleEdit = async (data: BookCategory) => {
  dialogTitle.value = '编辑分类';
  isEdit.value = true;
  currentCategoryId.value = data.categoryId;
  try {
    const res = await categoryApi.getCategoryById(data.categoryId!);
    categoryForm.value = { ...res };
    dialogVisible.value = true;
  } catch (error) {
    ElMessage.error('获取分类详情失败');
  }
};

/**
 * 删除分类
 */
const handleDelete = async (data: BookCategory) => {
  // 检查是否有子分类
  if (data.children && data.children.length > 0) {
    ElMessage.warning('该分类下有子分类，请先删除子分类');
    return;
  }

  try {
    await ElMessageBox.confirm('确定要删除该分类吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await categoryApi.deleteCategory(data.categoryId!);
    ElMessage.success('删除成功');
    fetchCategories();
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
      await categoryApi.updateCategory(categoryForm.value);
      ElMessage.success('更新成功');
    } else {
      await categoryApi.addCategory(categoryForm.value);
      ElMessage.success('新增成功');
    }
    dialogVisible.value = false;
    fetchCategories();
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败');
  }
};



onMounted(() => {
  fetchCategories();
});
</script>

<template>
  <div class="categories-page">
    <!-- 搜索和操作栏 -->
    <el-card class="toolbar-card" shadow="never">
      <div class="toolbar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索分类名称"
          clearable
          style="width: 300px;"
          :prefix-icon="Search"
        />
        <el-button type="primary" @click="handleAdd(0)">
          <el-icon><Plus /></el-icon>
          新增顶级分类
        </el-button>
      </div>
    </el-card>

    <!-- 分类树 -->
    <el-card class="tree-card" shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="card-title">分类列表</span>
        </div>
      </template>

      <el-empty v-if="categoryTree.length === 0" description="暂无分类数据" />

      <el-tree
        v-else
        :data="filteredCategoryTree"
        :props="treeProps"
        node-key="categoryId"
        default-expand-all
        :expand-on-click-node="false"
        class="category-tree"
      >
        <template #default="{ data }">
          <div class="tree-node-content">
            <span class="node-label" :class="{ 'is-parent': data.children && data.children.length > 0 }">
              {{ data.categoryName }}
            </span>
            <span v-if="data.description" class="node-desc">{{ data.description }}</span>
            <div class="node-actions">
              <el-button
                type="primary"
                link
                size="small"
                @click.stop="handleAdd(data.categoryId!)"
              >
                <el-icon><Plus /></el-icon>
                添加子分类
              </el-button>
              <el-button
                type="primary"
                link
                size="small"
                @click.stop="handleEdit(data)"
              >
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button
                type="danger"
                link
                size="small"
                @click.stop="handleDelete(data)"
              >
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
          </div>
        </template>
      </el-tree>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="categoryForm"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="categoryForm.categoryName" placeholder="请输入分类名称" />
        </el-form-item>

        <el-form-item label="父分类">
          <el-select v-model="categoryForm.parentId" style="width: 100%;" :disabled="isEdit && categoryForm.parentId === 0">
            <el-option
              v-for="cat in parentCategoryOptions"
              :key="cat.categoryId"
              :label="cat.categoryName"
              :value="cat.categoryId!"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="categoryForm.sort" :min="0" style="width: 100%;" />
        </el-form-item>

        <el-form-item label="描述">
          <el-input
            v-model="categoryForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue';
export default {
  components: { Search, Plus, Edit, Delete }
};
</script>

<style scoped>
.categories-page {
  padding: 0;
}

.toolbar-card {
  margin-bottom: 20px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.tree-card {
  min-height: 500px;
}

.category-tree {
  font-size: 14px;
}

.category-tree :deep(.el-tree-node__content) {
  height: 48px;
  padding: 0 8px;
  border-radius: 4px;
  margin: 2px 0;
}

.category-tree :deep(.el-tree-node__content:hover) {
  background-color: #F2F3F5;
}

.category-tree :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: #E8F3FF;
}

.tree-node-content {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 12px;
}

.node-label {
  font-size: 14px;
  color: #1D2129;
  flex: 1;
}

.node-label.is-parent {
  font-weight: 600;
}

.node-desc {
  font-size: 12px;
  color: #86909C;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.node-actions {
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.2s;
}

.category-tree :deep(.el-tree-node__content:hover) .node-actions {
  opacity: 1;
}
</style>
