<template>
  <!-- 整个应用只保留这一个路由出口，具体显示什么由 router/index.js 决定 -->
  <router-view />
</template>

<script setup>
// 清空这里的逻辑
</script>

<style>
/* 清理一下全局样式，保证登录页能全屏居中 */
body {
  margin: 0;
  padding: 0;
  background-color: #f5f7fa;
}
</style>