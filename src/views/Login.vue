<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { ElForm, ElFormItem, ElInput, ElButton, ElCard, ElMessage, ElTabs, ElTabPane, ElCheckbox } from 'element-plus';
import { authApi } from '../api';
import { useUserStore } from '../store/user';
import type { FormInstance, FormRules } from 'element-plus';
import type { AccountLoginRequest } from '../types';

const router = useRouter();
const userStore = useUserStore();

/**
 * 登录方式：account-账号密码，phone-手机验证码
 */
const loginType = ref<'account' | 'phone'>('account');

/**
 * 加载状态
 */
const loading = ref(false);

/**
 * 是否记住密码
 */
const rememberPassword = ref(false);

/**
 * 验证码倒计时
 */
const countdown = ref(0);

/**
 * 是否显示密码
 */
const showPassword = ref(false);

/**
 * 账号密码登录表单
 */
const accountForm = reactive<AccountLoginRequest>({
  phone: '',
  password: '',
});

/**
 * 手机验证码登录表单
 */
const phoneForm = reactive({
  phone: '',
  code: '',
});

/**
 * 表单引用
 */
const accountFormRef = ref<FormInstance>();
const phoneFormRef = ref<FormInstance>();

/**
 * 账号密码登录表单验证规则
 */
const accountRules: FormRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 18, message: '密码长度为 6-18 位', trigger: 'blur' },
  ],
};

/**
 * 手机验证码登录表单验证规则
 */
const phoneRules: FormRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码为6位数字', trigger: 'blur' },
  ],
};

/**
 * 账号密码登录表单是否有效
 */
const isAccountFormValid = computed(() => {
  const phoneValid = /^1[3-9]\d{9}$/.test(accountForm.phone);
  const passwordValid = accountForm.password.length >= 6 && accountForm.password.length <= 18;
  return phoneValid && passwordValid;
});

/**
 * 手机验证码登录表单是否有效
 */
const isPhoneFormValid = computed(() => {
  const phoneValid = /^1[3-9]\d{9}$/.test(phoneForm.phone);
  const codeValid = /^\d{6}$/.test(phoneForm.code);
  return phoneValid && codeValid;
});

/**
 * 是否可以发送验证码
 */
const canSendCode = computed(() => {
  return /^1[3-9]\d{9}$/.test(phoneForm.phone) && countdown.value === 0;
});

/**
 * 发送验证码
 */
const handleSendCode = async () => {
  if (!canSendCode.value) return;

  try {
    await authApi.getPhoneCode(phoneForm.phone);
    ElMessage.success('验证码已发送');

    // 开始倒计时
    countdown.value = 60;
    const timer = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0) {
        clearInterval(timer);
      }
    }, 1000);
  } catch (error: any) {
    ElMessage.error(error.message || '发送验证码失败');
  }
};

/**
 * 处理账号密码登录
 */
const handleAccountLogin = async () => {
  if (!isAccountFormValid.value) return;

  loading.value = true;
  try {
    const response = await authApi.accountLogin(accountForm);
    userStore.setToken(response.accessToken, response.refreshToken);

    // 记住密码
    if (rememberPassword.value) {
      localStorage.setItem('rememberPhone', accountForm.phone);
    } else {
      localStorage.removeItem('rememberPhone');
    }

    localStorage.setItem('userPhone', accountForm.phone);
    userStore.setUserInfo({ phone: accountForm.phone });
    ElMessage.success('登录成功');
    router.push('/');
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 处理手机验证码登录
 */
const handlePhoneLogin = async () => {
  if (!isPhoneFormValid.value) return;

  loading.value = true;
  try {
    const response = await authApi.phoneLogin(phoneForm.phone, phoneForm.code);
    userStore.setToken(response.accessToken, response.refreshToken);
    localStorage.setItem('userPhone', phoneForm.phone);
    userStore.setUserInfo({ phone: phoneForm.phone });
    ElMessage.success('登录成功');
    router.push('/');
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败');
  } finally {
    loading.value = false;
  }
};

/**
 * 处理登录
 */
const handleLogin = () => {
  if (loginType.value === 'account') {
    handleAccountLogin();
  } else {
    handlePhoneLogin();
  }
};

/**
 * 处理重置
 */
const handleReset = () => {
  if (loginType.value === 'account') {
    accountForm.phone = '';
    accountForm.password = '';
    accountFormRef.value?.resetFields();
  } else {
    phoneForm.phone = '';
    phoneForm.code = '';
    phoneFormRef.value?.resetFields();
  }
};

/**
 * 处理登录方式切换
 */
const handleTabChange = () => {
  handleReset();
};

/**
 * 初始化：加载记住的账号
 */
const initRememberedPhone = () => {
  const rememberedPhone = localStorage.getItem('rememberPhone');
  if (rememberedPhone) {
    accountForm.phone = rememberedPhone;
    rememberPassword.value = true;
  }
};

initRememberedPhone();
</script>

<template>
  <div class="login-wrapper">
    <div class="login-background">
      <div class="bg-shape shape-1"></div>
      <div class="bg-shape shape-2"></div>
      <div class="bg-shape shape-3"></div>
    </div>
    <div class="login-content">
      <div class="login-brand">
        <div class="brand-icon">
          <el-icon :size="48"><Reading /></el-icon>
        </div>
        <h1 class="brand-title">智图云</h1>
        <p class="brand-subtitle">AI 智能图书馆管理系统</p>
      </div>
      <el-card class="login-card" shadow="hover">
        <h2 class="login-title">欢迎登录</h2>

        <el-tabs v-model="loginType" @tab-change="handleTabChange" class="login-tabs">
          <!-- 账号密码登录 -->
          <el-tab-pane label="账号密码登录" name="account">
            <el-form
              ref="accountFormRef"
              :model="accountForm"
              :rules="accountRules"
              class="login-form"
            >
              <el-form-item prop="phone">
                <el-input
                  v-model="accountForm.phone"
                  placeholder="请输入手机号"
                  size="large"
                  :prefix-icon="Phone"
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="accountForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码（6-18位）"
                  size="large"
                  :prefix-icon="Lock"
                  @keyup.enter="handleAccountLogin"
                >
                  <template #suffix>
                    <el-icon @click="showPassword = !showPassword" class="password-toggle">
                      <Hide v-if="showPassword" />
                      <View v-else />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item class="form-options">
                <el-checkbox v-model="rememberPassword">记住密码</el-checkbox>
                <a href="#" class="forgot-link">忘记密码？</a>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <!-- 手机验证码登录 -->
          <el-tab-pane label="手机验证码登录" name="phone">
            <el-form
              ref="phoneFormRef"
              :model="phoneForm"
              :rules="phoneRules"
              class="login-form"
            >
              <el-form-item prop="phone">
                <el-input
                  v-model="phoneForm.phone"
                  placeholder="请输入手机号"
                  size="large"
                  :prefix-icon="Phone"
                />
              </el-form-item>
              <el-form-item prop="code">
                <div class="code-input-wrapper">
                  <el-input
                    v-model="phoneForm.code"
                    placeholder="请输入6位验证码"
                    size="large"
                    :prefix-icon="Message"
                    maxlength="6"
                    @keyup.enter="handlePhoneLogin"
                  />
                  <el-button
                    :disabled="!canSendCode"
                    @click="handleSendCode"
                    class="send-code-btn"
                    :type="canSendCode ? 'primary' : 'info'"
                  >
                    {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            :disabled="loginType === 'account' ? !isAccountFormValid : !isPhoneFormValid"
            @click="handleLogin"
            class="login-button"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
          <el-button size="large" @click="handleReset" class="reset-button">
            重 置
          </el-button>
        </div>
      </el-card>
      <p class="login-footer">© 2026 智图云科技 版权所有</p>
    </div>
  </div>
</template>

<script lang="ts">
import { Phone, Lock, Reading, Hide, View, Message } from '@element-plus/icons-vue';
export default {
  components: { Phone, Lock, Reading, Hide, View, Message }
};
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}

.login-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.bg-shape {
  position: absolute;
  border-radius: 50%;
  opacity: 0.1;
}

.shape-1 {
  width: 600px;
  height: 600px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  top: -200px;
  right: -100px;
  animation: float 20s ease-in-out infinite;
}

.shape-2 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #f093fb, #f5576c);
  bottom: -100px;
  left: -100px;
  animation: float 15s ease-in-out infinite reverse;
}

.shape-3 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #4facfe, #00f2fe);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 10s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-30px) rotate(10deg); }
}

@keyframes pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.1; }
  50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.15; }
}

.login-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
}

.login-brand {
  text-align: center;
  margin-bottom: 40px;
}

.brand-icon {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  color: #fff;
  box-shadow: 0 20px 60px rgba(102, 126, 234, 0.4);
}

.brand-title {
  font-size: 42px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px 0;
  letter-spacing: 4px;
}

.brand-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
  letter-spacing: 2px;
}

.login-card {
  width: 420px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border: none;
}

.login-card :deep(.el-card__body) {
  padding: 32px;
}

.login-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  text-align: center;
  margin: 0 0 24px 0;
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
}

.login-tabs :deep(.el-tabs__item) {
  font-size: 15px;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: #165DFF;
}

.login-tabs :deep(.el-tabs__active-bar) {
  background-color: #165DFF;
}

.login-form {
  margin-top: 16px;
}

.login-form :deep(.el-input__wrapper) {
  border-radius: 8px;
  padding: 4px 12px;
}

.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #165DFF inset;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #165DFF inset;
}

.password-toggle {
  cursor: pointer;
  color: #909399;
}

.password-toggle:hover {
  color: #165DFF;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.form-options :deep(.el-form-item__content) {
  justify-content: space-between;
}

.forgot-link {
  color: #165DFF;
  text-decoration: none;
  font-size: 14px;
}

.forgot-link:hover {
  color: #0E48E8;
}

.code-input-wrapper {
  display: flex;
  gap: 12px;
  width: 100%;
}

.code-input-wrapper .el-input {
  flex: 1;
}

.send-code-btn {
  width: 120px;
  height: 40px;
  border-radius: 8px;
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  background: linear-gradient(135deg, #165DFF 0%, #6B92F2 100%);
  border: none;
  transition: all 0.3s ease;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(22, 93, 255, 0.4);
}

.login-button:disabled {
  background: #c0c4cc;
}

.reset-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  color: #606266;
}

.reset-button:hover {
  border-color: #165DFF;
  color: #165DFF;
}

.login-footer {
  margin-top: 30px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}
</style>
