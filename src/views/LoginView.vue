<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref<FormInstance>()
const username = ref('')
const password = ref('')
const rememberMe = ref(false)

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度不能少于3个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' },
  ],
}

const isLoading = computed(() => authStore.loading)

async function handleLogin() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      await authStore.login({ username: username.value, password: password.value })
      ElMessage.success('登录成功')
      router.push('/dashboard')
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || '登录失败'
      ElMessage.error(message)
    }
  })
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    handleLogin()
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-wrapper">
      <div class="login-header">
        <div class="logo">WMS</div>
        <h1>智慧仓储管理系统</h1>
        <p>登录您的账户</p>
      </div>

      <el-form ref="formRef" :model="{ username, password }" :rules="rules" @keydown="handleKeyDown" class="login-form">
        <el-form-item prop="username">
          <el-input v-model="username" placeholder="用户名" clearable></el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input v-model="password" type="password" placeholder="密码" clearable show-password></el-input>
        </el-form-item>

        <el-form-item>
          <el-checkbox v-model="rememberMe">记住我</el-checkbox>
          <hr>
          <el-link type="primary">忘记密码?</el-link>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" @click="handleLogin" :loading="isLoading" class="login-btn">
            {{ isLoading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <p class="demo-hint">演示账户: <strong>admin/123456</strong></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-wrapper {
  width: 100%;
  max-width: 400px;
  padding: 40px 30px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  font-size: 48px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
}

.login-header h1 {
  font-size: 24px;
  margin: 10px 0 5px 0;
  color: #333;
}

.login-header p {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.login-form {
  margin-top: 20px;
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}

:deep(.el-input__wrapper) {
  padding: 8px 11px;
}

:deep(.el-form-item__content) {
  line-height: 1;
}

.login-btn {
  width: 100%;
  height: 40px;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
}

.login-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

.demo-hint {
  font-size: 12px;
  color: #999;
  margin: 0;
}

.demo-hint strong {
  color: #667eea;
  font-weight: 600;
}
</style>
