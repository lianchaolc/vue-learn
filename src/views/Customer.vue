<template>
  <div style="padding: 20px;">
    <h2>客户管理页面 (模板语法练习)</h2>

    <!-- 1. 测试按钮区 -->
    <div style="margin-bottom: 20px;">
      <button @click="toggleData">切换数据 (测试 v-if / v-show)</button>
      <span style="margin-left: 10px; color: gray;">
        当前状态：{{ showList ? '显示列表' : '隐藏列表' }}
      </span>
    </div>

    <!-- 2. v-show 与 v-if 的结合使用 -->
    <!-- v-show 只是隐藏，DOM还在；v-if 是直接销毁重建 -->
    <div v-show="showList">
      <h3>客户列表 (共 {{ customerList.length }} 位)</h3>

      <!-- 3. v-for 循环遍历数组 -->
      <div 
        v-for="(item, index) in customerList" 
        :key="item.id" 
        style="border: 1px solid #ccc; padding: 10px; margin-bottom: 10px; display: flex; align-items: center;"
      >
        <!-- 4. v-bind:src 简写为 :src 绑定图片 -->
        <img 
          :src="item.avatar" 
          alt="头像" 
          style="width: 50px; height: 50px; border-radius: 50%; margin-right: 15px;"
        >

        <div style="flex: 1;">
          <!-- 5. {{ }} 插值 -->
          <h4>{{ item.name }}</h4>
          
          <!-- 6. v-text 和 v-html 的使用 -->
          <!-- v-text 会把内容当纯文本，v-html 会解析 HTML 标签 -->
          <p>电话：<span v-text="item.phone"></span></p>
          <p>备注：<span v-html="item.remark"></span></p>
        </div>

        <!-- 7. v-bind:class 动态绑定样式 -->
        <!-- 如果 status 是 '正常'，绑定 active 类；如果是 '禁用'，绑定 inactive 类 -->
        <span 
          class="status-tag"
          :class="item.status === '正常' ? 'active' : 'inactive'"
        >
          {{ item.status }}
        </span>
      </div>

      <!-- 8. v-if / v-else 条件渲染（列表为空时显示） -->
      <div v-if="customerList.length === 0" style="color: red; text-align: center; padding: 20px;">
        暂无客户数据！
      </div>
    </div>

    <!-- 9. v-if / v-else-if / v-else 多条件分支 -->
    <!-- 根据 showList 的状态显示不同的提示语 -->
    <div style="margin-top: 30px; padding: 10px; background: #f9f9f9;">
      <h4>状态提示：</h4>
      <p v-if="!showList" style="color: red;">列表被隐藏了，请点击上方按钮打开。</p>
      <p v-else-if="customerList.length > 0" style="color: green;">数据加载正常，可进行管理操作。</p>
      <p v-else style="color: orange;">列表打开了，但目前没有数据。</p>
    </div>

    <!-- 10. 之前学到的网络请求也可以保留在这里 -->
    <div style="margin-top: 30px; border-top: 1px dashed #ccc; padding-top: 10px;">
      <button @click="fetchData">发起网络请求 (复习 axios)</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import request from '../utils/request.js' // 确保你的 request.js 路径正确

// 控制列表是否显示 (用于测试 v-show / v-if)
const showList = ref(true)

// 模拟的客户数据列表
const customerList = ref([
  {
    id: 1,
    name: '张三',
    phone: '13800138000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ZhangSan',
    status: '正常',
    remark: '<strong style="color:blue;">VIP客户</strong>，负责大客户业务。' // 测试 v-html
  },
  {
    id: 2,
    name: '李四',
    phone: '13900139000',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LiSi',
    status: '禁用',
    remark: '已离职，<em>停止合作</em>。' // 测试 v-html
  }
])

// 切换显示/隐藏
const toggleData = () => {
  showList.value = !showList.value
}

// 复习网络请求（如果有真实的接口，可以在这里请求并赋值给 customerList）
const fetchData = async () => {
  try {
    // 这里依然用测试接口演示
    const res = await request.get('https://jsonplaceholder.typicode.com/users')
    console.log('网络请求成功：', res)
    
    // 示例：如果后端返回的是数组，可以映射字段后赋值给 customerList
    // customerList.value = res.map(item => ({
    //   id: item.id,
    //   name: item.name,
    //   phone: item.phone,
    //   avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + item.username,
    //   status: '正常',
    //   remark: item.email
    // }))
  } catch (error) {
    console.error('请求失败', error)
  }
}
</script>

<style scoped>
/* 动态绑定的 class 样式 */
.status-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
}
/* 正常状态 - 绿色 */
.active {
  background-color: #42b983; 
}
/* 禁用状态 - 红色 */
.inactive {
  background-color: #ff4d4f;
}
</style>