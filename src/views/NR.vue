<template>
  <div style="padding: 20px;">
    <h2>使用封装好的 Axios 测试</h2>
    <button @click="runTest" style="padding: 10px 20px; font-size: 16px;">
      点击我执行 test() 函数
    </button>
  </div>
</template>

<script setup>
// 1. 引入你刚刚写好的 request.js 里面的 test 方法
// ⚠️ 注意路径：假设你的 request.js 和这个页面在同一层级，如果它在 utils 文件夹里，请写成 '../utils/request.js'
import { test } from '../utils/request.js' 

// 2. 写一个点击事件来触发它
const runTest = async () => {
  console.log('--- 准备开始测试网络请求 ---')
  await test()
  console.log('--- 测试流程结束，请查看上方日志 ---')
}
</script>