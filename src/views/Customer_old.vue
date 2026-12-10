<template>
  <div class="customer-container">
    <!-- 1. 页面头部：面包屑与操作区 -->
    <div class="page-header">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item>首页</el-breadcrumb-item>
        <el-breadcrumb-item>客户管理</el-breadcrumb-item>
      </el-breadcrumb>
      <div class="header-actions">
        <!-- loading 时按钮禁用并显示"加载中"，防止重复点击 -->
        <el-button type="primary" :loading="loading" @click="fetchCustomerData">
          {{ loading ? '加载中...' : '刷新数据' }}
        </el-button>
        <el-button type="success" @click="handleAdd">新增客户</el-button>
      </div>
    </div>

    <!-- 2. 搜索与过滤区 -->
    <div class="filter-section">
      <!-- .trim 自动去除首尾空格，避免用户误输入空格导致搜不到 -->
      <el-input
        v-model.trim="searchQuery"
        placeholder="输入客户姓名搜索..."
        clearable
        style="width: 250px; margin-right: 10px;"
      />
      <el-select v-model="statusFilter" placeholder="状态筛选" clearable style="width: 150px;">
        <el-option label="全部" value="" />
        <el-option label="正常" value="正常" />
        <el-option label="禁用" value="禁用" />
      </el-select>
    </div>

    <!-- 3. 数据表格区 -->
    <!-- v-loading 在数据请求期间显示遮罩，避免白屏 -->
    <div v-loading="loading" class="table-wrapper">
      <!-- 空数据时隐藏表格，只显示空状态，避免"表头+空行+空状态"三重冗余 -->
      <el-table
        v-if="pagedList.length > 0"
        :data="pagedList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="name" label="客户姓名" />

        <!-- 作用域插槽：拿到当前行 row，自定义渲染头像 -->
        <el-table-column label="头像">
          <template #default="{ row }">
            <!-- @error 头像加载失败时回退到默认图，避免破图 -->
            <el-avatar
              :size="40"
              :src="row.avatar"
              @error="() => true"
            >
              {{ row.name.charAt(0) }}
            </el-avatar>
          </template>
        </el-table-column>

        <el-table-column prop="phone" label="联系电话" />

        <el-table-column label="客户状态">
          <template #default="{ row }">
            <!-- 三元表达式动态决定标签颜色 -->
            <el-tag :type="row.status === '正常' ? 'success' : 'danger'">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click.stop="handleEdit(row)">编辑</el-button>
            <!-- popconfirm 已做二次确认，handleDelete 内不再重复弹窗 -->
            <el-popconfirm title="确定要删除该客户吗？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态：仅当无数据且非加载中时显示 -->
      <el-empty v-else-if="!loading" description="暂无客户数据" />
    </div>

    <!-- 5. 分页区 -->
    <!-- total 绑定过滤后的总数，保证搜索后分页信息正确 -->
    <div class="pagination-wrapper">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalCount"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// ================= 1. 响应式数据 =================
const loading = ref(false)       // 加载状态，控制按钮 loading 和表格遮罩
const searchQuery = ref('')      // 搜索关键词
const statusFilter = ref('')     // 状态筛选值，空串表示"全部"
const customerList = ref([])     // 原始全量数据（模拟后端返回）
const currentPage = ref(1)       // 当前页码
const pageSize = ref(10)         // 每页条数

// ================= 2. 计算属性 =================
// filteredList：根据搜索词和状态过滤后的全量结果（不含分页）
const filteredList = computed(() => {
  return customerList.value.filter(item => {
    // 姓名包含搜索词（空串时 includes('') 恒为 true，相当于不过滤）
    const matchSearch = item.name.includes(searchQuery.value)
    // 状态筛选为空时不过滤，否则精确匹配
    const matchStatus = statusFilter.value ? item.status === statusFilter.value : true
    return matchSearch && matchStatus
  })
})

// totalCount：分页总数 = 过滤后的数量（修复原模板写死 45 的问题）
const totalCount = computed(() => filteredList.value.length)

// pagedList：对过滤结果做前端切片，真正驱动表格渲染（修复分页失效）
const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredList.value.slice(start, start + pageSize.value)
})

// ================= 3. 监听：搜索/筛选变化时重置页码 =================
// 场景：用户在第 5 页搜索只剩 2 条，若不重置会停留在第 5 页显示空白
watch([searchQuery, statusFilter], () => {
  currentPage.value = 1
})

// ================= 4. 生命周期 =================
onMounted(() => {
  fetchCustomerData()
})

// ================= 5. 模拟 API 请求 =================
const fetchCustomerData = async () => {
  loading.value = true
  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 800))

    // 模拟后端返回数据（真实场景替换为 await request.get('/api/customer/list')）
    const mockData = Array.from({ length: 45 }).map((_, i) => ({
      id: i + 1,
      name: ['张三', '李四', '王五', '赵六', '孙七'][i % 5] + i,
      phone: `138${String(i).padStart(8, '0')}`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=user${i}`,
      status: i % 3 === 0 ? '禁用' : '正常'
    }))

    customerList.value = mockData
    ElMessage.success('数据加载成功')
  } catch (error) {
    console.error(error)
    ElMessage.error('数据加载失败，请重试')
  } finally {
    // finally 保证无论成功失败 loading 都会关闭
    loading.value = false
  }
}

// ================= 6. 分页事件 =================
// 前端分页下无需重新请求，页码/页大小已由 v-model 双向绑定；
// 真实后端分页时，这里应重新调用 fetchCustomerData 并传 page/size
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1 // 改变每页条数后回到第一页，避免越界
  ElMessage.info(`每页 ${val} 条`)
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  ElMessage.info(`跳转到第 ${val} 页`)
}

// ================= 7. 业务操作 =================
const handleAdd = () => {
  ElMessage.success('新增客户功能 (待开发)')
}

const handleEdit = (row) => {
  // 真实场景：router.push({ path: '/edit', query: { id: row.id } })
  ElMessage.warning(`准备编辑客户：${row.name}`)
}

// 删除：确认逻辑已由 el-popconfirm 承担，此处直接执行删除
const handleDelete = (id) => {
  // 真实场景：await request.delete(`/api/customer/${id}`)
  customerList.value = customerList.value.filter(item => item.id !== id)
  ElMessage.success('删除成功')

  // 删除后若当前页已空且不是第一页，自动回退一页，避免显示空白页
  if (pagedList.value.length === 0 && currentPage.value > 1) {
    currentPage.value--
  }
}
</script>

<style scoped>
.customer-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: #fff;
  padding: 15px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);
}

.filter-section {
  margin-bottom: 20px;
  background: #fff;
  padding: 15px;
  border-radius: 4px;
}

.table-wrapper {
  background: #fff;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  background: #fff;
  padding: 15px;
  border-radius: 4px;
}
</style>