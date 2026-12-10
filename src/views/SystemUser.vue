<template>
  <div class="user-container">
    <h2>用户列表</h2>

    <!-- 1. 加载状态展示 -->
    <div v-if="loading" class="loading-box">
      正在加载数据，请稍候...
    </div>

    <!-- 2. 错误状态展示 -->
    <div v-else-if="error" class="error-box">
      {{ error }}
    </div>

    <!-- 3. 数据展示区 -->
    <div v-else class="table-wrapper">
      <!-- 如果数据为空，展示暂无数据提示 -->
      <div v-if="userList.length === 0" class="empty-box">
        暂无用户数据
      </div>

  <table v-if="userList.length > 0" class="custom-table">
  <!--这段是有异常警告的消除代码-->
   <caption style="display: none;">用户数据列表</caption> 
    <thead>
      <tr>
        <th>序号</th>
        <th>用户名 (username)</th>
        <th>电话 (usertel)</th>
        <th>预留 ()</th>
        <th>预留 ()</th>
        <th>操作</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(item, index) in userList" :key="index">
        <td>{{ index + 1 }}</td>
        <td>{{ item.username }}</td>
        <td>{{ item.usertel }}</td>
        <td>{{  }}</td>
        <td>{{  }}</td>
        <td>
          <button class="btn-edit" @click="handleEdit(item)">编辑</button>
          <button class="btn-delete" @click="handleDelete(item)">删除</button>
        </td>
      </tr>
    </tbody>
  </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const userList = ref([]) 
const loading = ref(false) 
const error = ref('') 

const fetchData = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await axios.get('http://localhost:8088/api/list')
    
    if (response.data.code === 200) {
      userList.value = response.data.data 
    } else {
      error.value = response.data.message || '获取数据失败'
    }
  } catch (err) {
    error.value = '网络请求失败，请检查后端是否启动'
    console.error(err)
  } finally {
    loading.value = false
  }
}

// 你可以在这里绑定编辑和删除事件，学习事件传参
const handleEdit = (row) => {
  console.log('点击了编辑，当前行数据：', row)
  // 后续这里可以写弹窗逻辑
}

const handleDelete = (row) => {
  console.log('点击了删除，当前行数据：', row)
  // 后续这里可以写发送 delete 请求的逻辑
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
/* 原生 CSS 美化 */
.user-container {
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin: 20px;
}

h2 {
  font-size: 18px;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

/* 基础状态提示框 */
.loading-box, .empty-box {
  padding: 30px;
  text-align: center;
  color: #909399;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.error-box {
  padding: 30px;
  text-align: center;
  color: #f56c6c;
  background-color: #fef0f0;
  border-radius: 4px;
}

/* 表格美化核心 */
.custom-table {
  width: 100%;
  border-collapse: collapse; /* 去掉单元格之间的空隙 */
  font-size: 14px;
  color: #606266;
}

/* 表头样式 */
.custom-table th {
  background-color: #f5f7fa;
  color: #909399;
  font-weight: bold;
  text-align: left;
  padding: 12px 15px;
  border-bottom: 1px solid #ebeef5;
}

/* 单元格样式 */
.custom-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #ebeef5;
  text-align: left;
}

/* 鼠标悬停变色的斑马纹/高亮效果 */
.custom-table tbody tr:hover {
  background-color: #f5f7fa;
}

/* 原生按钮美化 */
button {
  padding: 5px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-right: 8px;
  transition: 0.2s;
}

.btn-edit {
  background-color: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
}

.btn-edit:hover {
  background-color: #409eff;
  color: #fff;
}

.btn-delete {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fde2e2;
}

.btn-delete:hover {
  background-color: #f56c6c;
  color: #fff;
}
</style>