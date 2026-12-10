<template>
  <!-- 页面最外层容器，相对定位，用来承载循环水印 -->
  <div class="add-user-wrap">
    <!-- 循环水印层 -->
    <div class="watermark-wrap"></div>

    <!-- 面包屑导航，展示当前页面层级，和后台系统风格统一 -->
    <el-breadcrumb class="breadcrumb" separator="/">
      <el-breadcrumb-item>用户管理</el-breadcrumb-item>
      <el-breadcrumb-item>新增用户</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- ElementPlus 卡片组件，承载表单内容，自定义阴影 -->
    <el-card class="form-card">
      <el-form
        :model="addForm"
        :rules="formRules"
        ref="formRef"
        label-width="100px"
        label-position="right"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="usertel" prop="usertel">
          <el-input v-model="addForm.usertel" placeholder="请输入usertel" />
        </el-form-item>
        <el-form-item label="phone" prop="phone">
          <el-input v-model="addForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="status" prop="status">
          <el-select v-model="addForm.status" placeholder="请选择状态">
            <el-option label="启用" value="1" />
            <el-option label="禁用" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="emp1">
          <el-input v-model="addForm.emp1" placeholder="emp1" />
        </el-form-item>
        <el-form-item label="emp2">
          <el-input v-model="addForm.emp2" placeholder="emp2" />
        </el-form-item>

        <el-form-item class="btn-row">
          <el-button type="primary" @click="submitAdd">保存</el-button>
          <el-button @click="backList">返回列表</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
// 引入 vue 的 ref，用来创建响应式变量
import { ref } from 'vue'
// 引入路由钩子，实现页面跳转
import { useRouter } from 'vue-router'

// 获取路由实例
const router = useRouter()
// 表单 ref，用来调用表单校验方法
const formRef = ref(null)

// 表单响应式数据，和页面输入框双向绑定
const addForm = ref({
  username: '',
  usertel: '',
  phone: '',
  status: '1', // 默认启用
  emp1: '',
  emp2: ''
})

// 表单校验规则
const formRules = ref({
  username: [
    { required: true, message: '用户名不能为空', trigger: 'blur' }
  ]
})

// 提交新增函数
const submitAdd = async () => {
  // 调用表单内置校验方法，校验全部规则
  await formRef.value.validate(async (valid) => {
    // valid 为 false 代表校验不通过，直接终止
    if (!valid) return
    // 发起 POST 请求，调用后端新增接口
    const res = await fetch('http://localhost:8088/api/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' // 声明请求体是 json
      },
      // 将表单对象转为 json 字符串传给后端
      body: JSON.stringify(addForm.value)
    })
    // 解析后端返回的 json
    const result = await res.json()
    // 判断后端返回成功码（后端约定成功是 code:200）
    if (result.code === 200) {
      alert(result.message)
      // 成功后跳转到用户列表页面
      router.push('/system/user')
    } else {
      alert('新增失败：' + result.message)
    }
  })
}

// 返回列表页面
const backList = () => {
  router.push('/system/user')
}
</script>

<style scoped>
/* scoped 代表样式只作用在当前组件，不污染其他页面 */
.add-user-wrap {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100%;
  position: relative;
  overflow: hidden;
}
/* 循环平铺水印层 */
.watermark-wrap {
  position: absolute;
  inset: 0;
  /* 背景图方式，重复平铺，斜向文字 */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='140'%3E%3Ctext x='0' y='70' font-size='22' fill='%23d0d4db' transform='rotate(-30 0 70)' %3Exxx公司%3C/text%3E%3C/svg%3E");
  background-repeat: repeat;
  pointer-events: none; /* 不拦截鼠标点击 */
  user-select: none;
  opacity: 0.6;
}
.breadcrumb {
  margin-bottom: 16px; /* 面包屑和下方表单拉开间距 */
}
.form-card {
  max-width: 720px; /* 限制卡片最大宽度，后台表单舒适宽度 */
  /* 覆盖默认阴影，更柔和高级 */
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important;
}
.btn-row {
  margin-top: 20px !important; /* 按钮区域和上面表单拉开距离 */
  text-align: right; /* 按钮靠右对齐，后台标准布局 */
}
</style>
