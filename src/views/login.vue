<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2 style="text-align: center; margin-bottom: 20px;">系统登录</h2>
      <el-form :model="loginForm">
        <el-form-item>
          <el-input v-model="loginForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item>
          <!-- 🚨 注意：这里绑定的字段从 password 改成 usertel -->
          <el-input v-model="loginForm.usertel" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%;" :loading="loading" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const loading = ref(false)

// 1. 表单数据也改成 usertel
const loginForm = ref({
  username: '',
  usertel: '' // 🚨 这里改成 usertel
})

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.usertel) {
    ElMessage.warning('请输入账号和密码')
    return
  }

  loading.value = true
  try {
    // 2. 直接发送整个 loginForm（里面已经包含 username 和 usertel 了）
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(loginForm.value) 
    })

    const res = await response.json()
    console.log('后端返回的真实数据:', res)

    // 3. 注意看你的后端登录成功后返回的是不是 token
    if (res.token) {
      ElMessage.success('登录成功！')
      localStorage.setItem('token', res.token)
      router.push('/customer') 
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('网络请求失败，请检查后端是否启动')
  } finally {
    loading.value = false
  }
}
</script>