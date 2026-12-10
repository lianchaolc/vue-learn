<template>
  <div class="user-container">
    <h2>用户列表</h2>
     <!-- 新增按钮 -->
<button class="btn-add" @click="goAdd">新增用户</button>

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
  <!-- ===== 编辑弹窗放这里！table 的后面，平级 ===== -->
<div v-if="editVisible" class="dialog-mask">
  <div class="dialog-box">
    <h3>编辑用户</h3>
    <div>
      <label>用户名：</label>
      <input v-model="editForm.username" />
    </div>
    <div>
      <label>电话：</label>
      <input v-model="editForm.usertel" />
    </div>
    <div style="margin-top:10px">
      <button @click="editVisible = false">取消</button>
      <button @click="submitEdit">保存</button>
    </div>
  </div>
  </div>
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
  editForm.value = { ...row }

  // 把弹窗标记改成 true → 弹窗显示出来
  editVisible.value = true
}
// 提交保存：发给后端，成功更新本地表格、关闭弹窗
const submitEdit = async () => {
  try {
    // 发更新请求
    const res = await axios.put('/api/user/update', editForm.value)
    if (res.data.code === 0) {
      // 找到列表里对应那一行，替换数据
      const findIndex = userList.value.findIndex(u => u.id === editForm.value.id)
      if (findIndex !== -1) {
        userList.value[findIndex] = { ...editForm.value }
      }
      // 关闭弹窗
      editVisible.value = false
    } else {
      console.log('保存失败：', res.data.msg)
    }
  } catch (err) {
    console.error('请求异常：', err)
  }
}

const handleDelete = (row) => {
  console.log('点击了删除，当前行数据：', row)
  if (!row.username) {
    alert('缺少用户名，无法删除')
    return
  }
  if (!confirm(`确定要删除用户【${row.username}】吗？`)) {
    return
  }

  const sendBody = { username: row.username.trim() }
  console.log('发送的body：', sendBody, JSON.stringify(sendBody))

  fetch('/api/delete', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(sendBody)
  })
  .then(res => res.json())
  .then(data => {
    console.log('删除返回：', data)
    if (data.code === 200) {
      alert('删除成功')
      // getTableList()
    } else {
      alert(data.message || '删除失败')
    }
  })
  .catch(err => {
    console.error('请求异常：', err)
    alert('请求出错')
  })
}

//是说：页面渲染好之后，调用 `fetchData` 拉取数据（后端接口、初始化列表这类逻辑一般放这里）。
onMounted(() => {
  fetchData()
})

// 开头导入
import { useRouter } from 'vue-router'

// 拿到 router 对象，这一句不能少
const router = useRouter()

// 你的跳转函数
const goAdd = () => {
  router.push('/system/user/add')
}
/// 新增按钮
// 跳转到新增页面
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
/**编辑弹窗的样式**/
/* 遮罩层整体样式 */
.dialog-mask {
  position: fixed;       /* 固定定位，脱离文档流，不会跟着页面滚动跑 */
  inset: 0;              /* 简写：top/right/bottom/left 全部设为 0，铺满整个屏幕 */
  background: rgba(0,0,0,0.5); /* 黑色半透明背景，后面页面变暗 */
  display: flex;         /* 开启弹性布局，用来居中里面的弹窗盒子 */
  align-items: center;   /* 垂直方向居中 */
  justify-content: center; /* 水平方向居中 */
}

/* 弹窗内容盒子 */
.dialog-box {
  background: white;     /* 弹窗底色白色 */
  padding: 20px;         /* 内部留白，文字和边框之间留出空隙 */
  border-radius: 6px;    /* 圆角，让四个角不生硬 */
}

</style>