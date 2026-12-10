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
       <span>{{ username || '管理员' }}</span>
        <button @click="handleLogout">退出2</button>
    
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
/** 这里暂时不用写逻辑，先搭框架**/
/***退出2026.12.9最简基础版（原生 confirm）**/


import{useRouter} from 'vue-router'

const router=useRouter()
// 退出登陆

const  handleLogout=()=>{
  console.log('点击退出执行了') // 加这一行
  if (confirm('确定退出登录？')) {
    // 删除本地 token，按你实际存储位置调整
    localStorage.removeItem('token')
    // 跳登录页
    router.push('/login')
  }
}
//2026.12.9
const username = localStorage.getItem('username')
const usertel = localStorage.getItem('usertel')

console.log('测试==========='+username) // 加这一行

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
  color: #333;
}

.layout-wrap {
  height: 100vh;
  width: 100%;  /* 加上这一行！重点 */
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部栏 */
.top-header {
  height: 60px;
  background-color: #1677ff;
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 30px;
}
.top-header .logo {
  font-size: 18px;
  font-weight: bold;
  width: 200px;
}
.top-nav {
  display: flex;
  gap: 24px;
}
.top-nav a {
  color: #fff;
  padding: 0 8px;
  line-height: 60px;
}
.top-nav a.router-link-active {
  border-bottom: 3px solid #fff;
}
.user-info {
  margin-left: auto;
  display: flex;
  gap:12px;
  align-items: center;
}
.user-info button {
  padding:4px 8px;
  cursor: pointer;
}

/* 主体：侧边栏 + 内容区 */
.main-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧菜单 */
.left-aside {
  width: 200px;
  background-color: #2f3742;
  color: #fff;
  padding-top: 10px;
  overflow-y: auto;
}
.menu-title {
  padding:12px 20px;
  color:#aaa;
  font-size:13px;
}
.side-menu li a {
  display: block;
  padding:12px 20px;
  color:#cbd5e1;
}
.side-menu li a.router-link-active {
  background-color: #1677ff;
  color:#fff;
}

/* 右侧内容 */
.content {
  flex: 1;
  padding: 20px;
  background-color: #f5f7fa;
  overflow-y: auto;
}

</style>
