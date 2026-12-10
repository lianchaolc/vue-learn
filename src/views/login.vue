<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">系统登录</h2>
      <div class="form-item">
        <input
          v-model="loginForm.username"
          type="text"
          class="input-box"
          placeholder="请输入用户名"
        />
      </div>
      <div class="form-item">
        <input
          v-model="loginForm.usertel"
          type="password"
          class="input-box"
          placeholder="请输入密码"
        />
      </div>
      <div class="form-item">
        <button class="login-btn" :disabled="loading" @click="handleLogin">
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
//- `loading.value = false` → 不加载，加载动画关掉
//- `loading.value = true` → 正在请求，页面显示 loading 转圈
const loginForm = ref({
  username: '',
  usertel: ''
})

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.usertel) {
    alert('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(loginForm.value)
    })
    const res = await response.json()
    console.log('后端返回的真实数据:', res)
    if (res.token) {
      localStorage.setItem('token', res.token)

      localStorage.setItem('username', res.user.username)
      localStorage.setItem('usertel', res.user.usertel)
      console.log(res.user.username)
      router.push('/customer')
    } else {
      alert(res.message || '登录失败')
    }
  } catch (error) {
    console.error(error)
    alert('网络请求失败，请检查后端是否启动')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  background-color: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card {
  width: 380px;
  padding: 36px 32px;
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}
.login-title {
  text-align: center;
  margin-bottom: 24px;
  color: #222;
  font-weight: 500;
}
.form-item {
  margin-bottom: 16px;
}
.input-box {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 15px;
  outline: none;
  box-sizing: border-box;
}
.input-box:focus {
  border-color: #409eff;
}
.login-btn {
  width: 100%;
  height: 44px;
  border: none;
  background-color: #409eff;
  color: #fff;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
}
.login-btn:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}
.login-container {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

</style>
