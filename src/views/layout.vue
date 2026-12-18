<template>
  <div class="layout-wrap">
    <!-- 顶部导航 -->
    <header class="top-header">
      <div class="logo">现金押运管理系统</div>
      <nav class="top-nav">
        <router-link to="/">首页看板</router-link>
        <router-link to="/customer">客户库存管理</router-link>
        <router-link to="/box">款箱管理</router-link>
        <router-link to="/transport">押运管理</router-link>
      </nav>
      <div class="user-info">
        <span class="user-name">{{ username || '管理员' }}</span>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </div>
    </header>

    <div class="main-body">
      <!-- 左侧侧边菜单 -->
      <aside class="left-aside">
        <div class="menu-title">工作台</div>
        <ul class="side-menu">
          <li>
            <router-link to="/">首页看板</router-link>
          </li>
          <li>
            <router-link to="/customer">客户管理</router-link>
          </li>
          <li>
            <router-link to="/box">款箱管理</router-link>
          </li>
          <li>
            <router-link to="/transport">押运管理</router-link>
          </li>

          <li>
            <router-link to="/cart">购物车数据</router-link>
          </li>
   
        </ul>
        <div class="menu-title">系统管理</div>
        <ul class="side-menu">
          <li>
            <router-link to="/system/user">用户管理</router-link>
          </li>
        </ul>
        <ul class="side-menu">
          <li>
            <router-link to="/NR">网络球</router-link>
          </li>
        </ul>
       
      </aside>

      <!-- 主体内容区域，路由页面在这里渲染 -->
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
// 退出登陆
const handleLogout = () => {
  console.log('点击退出执行了')
  if (confirm('确定退出登录？')) {
    localStorage.removeItem('token')
    router.push('/login')
  }
}
const username = localStorage.getItem('username')
const usertel = localStorage.getItem('usertel')
console.log('测试===========' + username)
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
ul, li {
  list-style: none;
}
a {
  text-decoration: none;
}

.layout-wrap {
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: "Microsoft Yahei", sans-serif;
}

/* 顶部栏 深灰稳重款，不刺眼 */
.top-header {
  height: 60px;
  background-color: #1d2939;
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 32px;
}
.top-header .logo {
  font-size: 19px;
  font-weight: 600;
  width: 210px;
  letter-spacing: 1px;
}
.top-nav {
  display: flex;
  gap: 4px;
}
.top-nav a {
  color: #d0d5dd;
  padding: 0 16px;
  line-height: 60px;
  transition: 0.2s;
}
.top-nav a:hover {
  color: #ffffff;
  background: rgba(255,255,255,0.08);
}
.top-nav a.router-link-active {
  color: #ffffff;
  border-bottom: 3px solid #2584ff;
}
.user-info {
  margin-left: auto;
  display: flex;
  gap: 16px;
  align-items: center;
}
.user-name {
  color: #e5e7eb;
  font-size: 14px;
}
.logout-btn {
  padding: 5px 12px;
  border: none;
  border-radius: 4px;
  background: #c43232;
  color: #fff;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.2s;
}
.logout-btn:hover {
  background: #a82828;
}

/* 主体：侧边栏 + 内容区 */
.main-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧菜单 深灰商务侧边栏 */
.left-aside {
  width: 200px;
  background-color: #1d2939;
  color: #fff;
  padding-top: 12px;
  overflow-y: auto;
}
.menu-title {
  padding: 12px 20px;
  color: #9ca3af;
  font-size: 12px;
  letter-spacing: 0.5px;
}
.side-menu li a {
  display: block;
  padding: 12px 20px;
  color: #cbd5e1;
  font-size: 14px;
  transition: 0.2s;
}
.side-menu li a:hover {
  background: rgba(255,255,255,0.06);
  color: #fff;
}
.side-menu li a.router-link-active {
  background-color: #2584ff;
  color: #fff;
}

/* 右侧内容区，柔和底色，适合报表、业务表格 */
.content {
  flex: 1;
  padding: 20px;
  background-color: #f2f4f7;
  overflow-y: auto;
}
</style>
