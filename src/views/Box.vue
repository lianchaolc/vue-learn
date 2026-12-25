<template>
  <div class="vault-page">
    <!-- ========== 页头 ========== -->
    <div class="page-header">
      <div>
        <h2 class="page-title">款箱管理</h2>
        <p class="page-subtitle">管理押运款箱的入库、押运、状态与客户归属</p>
      </div>
      <el-button type="primary" :icon="Refresh" circle @click="loadList" title="刷新" />
    </div>

    <!-- ========== 统计卡片三连 ========== -->
    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">款箱总数</div>
        <div class="stat-value">{{ stats.total }}</div>
      </div>
      <div class="stat-card" style="border-left-color: #67c23a">
        <div class="stat-label">在库款箱</div>
        <div class="stat-value green">{{ stats.inStore }}</div>
      </div>
      <div class="stat-card" style="border-left-color: #e6a23c">
        <div class="stat-label">押运中款箱</div>
        <div class="stat-value orange">{{ stats.inTransit }}</div>
      </div>
    </div>

    <!-- ========== 主卡片：工具栏 + 表格 ========== -->
    <div class="card">
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="输入箱号搜索"
          style="width: 220px"
          clearable
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button type="success" @click="handleAdd">新增款箱</el-button>
        <div style="flex: 1"></div>
        <!-- 状态筛选 -->
        <el-select
          v-model="query.status"
          placeholder="状态筛选"
          clearable
          style="width: 140px"
          @change="handleSearch"
        >
          <el-option label="全部" value="" />
          <el-option label="在库" value="in" />
          <el-option label="押运中" value="transit" />
          <el-option label="已出库" value="out" />
        </el-select>
      </div>

      <!-- 表格：绑定 pagedList（分页后的数据），不再直接用 filteredList -->
      <el-table :data="pagedList" stripe style="width: 100%">
        <el-table-column prop="boxNo" label="箱号" width="160" />
        <el-table-column prop="customer" label="所属客户" width="220" />
        <el-table-column prop="amount" label="金额(元)" width="140" align="right">
          <template #default="{ row }">
            {{ row.amount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="当前位置" min-width="180" />
        <el-table-column prop="updateTime" label="最近更新时间" width="180" />
        <el-table-column prop="status" label="状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="详情" width="120" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页：v-model 自动触发 pagedList 重算，无需再绑 @change 刷新 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="filteredList.length"
          :page-sizes="[5, 10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </div>

    <!-- ========== 详情抽屉 ========== -->
    <!-- @closed="currentRow = null"：关闭后清空数据，配合 v-if 保证下次打开重新挂载、重新播放动画 -->
    <el-drawer v-model="drawerVisible" title="款箱详情" size="420px" @closed="currentRow = null">
      <!-- class="detail-body" 与样式里的 .detail-body 对应 -->
      <div class="detail-body" v-if="currentRow">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="箱号">{{ currentRow.boxNo }}</el-descriptions-item>
          <el-descriptions-item label="所属客户">{{ currentRow.customer }}</el-descriptions-item>
          <el-descriptions-item label="金额">
            {{ currentRow.amount.toLocaleString() }} 元
          </el-descriptions-item>
          <el-descriptions-item label="当前位置">{{ currentRow.location }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusTagType(currentRow.status)">
              {{ statusText(currentRow.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentRow.updateTime }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleAdd">新增同款</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
// 1. 第三方库 / Vue 相关
//import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

// 2. 组件
//import BoxDetail from './components/BoxDetail.vue'

// 3. 工具函数 / 常量
//import { formatTime } from '@/utils'

import { ref, reactive, computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// 原始数据（模拟，之后替换成接口）
const list = ref([
  {
    boxNo: 'BX001',
    customer: '工商银行',
    amount: 1200000,
    location: '中心金库 A 区',
    status: 'in',
    updateTime: '2024-05-20 09:12',
  },
  {
    boxNo: 'BX002',
    customer: '建设银行',
    amount: 860000,
    location: '押运途中 · 3号车',
    status: 'transit',
    updateTime: '2024-05-20 10:35',
  },
  {
    boxNo: 'BX003',
    customer: '农业银行',
    amount: 1500000,
    location: '中心金库 B 区',
    status: 'in',
    updateTime: '2024-05-19 16:40',
  },
  {
    boxNo: 'BX004',
    customer: '中国银行',
    amount: 420000,
    location: '客户网点交接中',
    status: 'transit',
    updateTime: '2024-05-20 11:02',
  },
  {
    boxNo: 'BX005',
    customer: '交通银行',
    amount: 980000,
    location: '已送达客户金库',
    status: 'out',
    updateTime: '2024-05-18 14:20',
  },
  {
    boxNo: 'BX006',
    customer: '交通银行6',
    amount: 980000,
    location: '已送达客户金库6',
    status: 'out', // 修复：原来写成 out6 导致标签显示异常
    updateTime: '2024-05-18 14:20', // 修复：原来多写了一个 6
  },
])

// 查询条件
const query = reactive({ keyword: '', status: '', page: 1, size: 10 })

// 过滤后的列表（全量，供分页与总数使用）
const filteredList = computed(() => {
  return list.value.filter((item) => {
    const kw = query.keyword.trim()
    const matchKw = !kw || item.boxNo.includes(kw) || item.customer.includes(kw)
    const matchStatus = !query.status || item.status === query.status
    return matchKw && matchStatus
  })
})

// 分页后的当前页数据（新增：真正做切片，切页码时表格内容才会变化）
const pagedList = computed(() => {
  const start = (query.page - 1) * query.size // 起始索引
  return filteredList.value.slice(start, start + query.size) // 截取当前页
})

// 统计
const stats = computed(() => {
  const arr = list.value
  return {
    total: arr.length,
    inStore: arr.filter((i) => i.status === 'in').length,
    inTransit: arr.filter((i) => i.status === 'transit').length,
  }
})

// 状态映射（兜底显示原值，避免未知状态直接空白）
const statusText = (s) => ({ in: '在库', transit: '押运中', out: '已出库' })[s] || s
const statusTagType = (s) => ({ in: 'success', transit: 'warning', out: 'info' })[s] || 'info'

// 操作
const handleSearch = () => {
  query.page = 1 // 搜索后回到第一页
}
const handleReset = () => {
  query.keyword = ''
  query.status = ''
  query.page = 1
}
const handleAdd = () => ElMessage.info('打开新增款箱表单（待接入）')
const loadList = () => ElMessage.success('列表已刷新')

// 详情抽屉
const drawerVisible = ref(false)
const currentRow = ref(null)
const openDetail = (row) => {
  currentRow.value = row
  drawerVisible.value = true
}
</script>

<style scoped>
/* ===================== 页面外框 ===================== */
.vault-page {
  background-color: #f0f2f5; /* 页面背景：浅灰色（#f0f2f5 常见后台灰底） */
  min-height: calc(100vh - 60px); /* 最小高度 = 视口高度(100vh) 减去顶部导航栏 60px */
  padding: 24px; /* 四边内边距各 24px，内容不贴边 */
  box-sizing: border-box; /* 盒模型：padding 算进宽高里，防止元素被撑爆 */
}

/* ===================== 页头（标题+右侧操作区） ===================== */
.page-header {
  display: flex; /* 横向弹性布局，子元素一行排开 */
  justify-content: space-between; /* 主轴两端对齐：左边标题，右边按钮 */
  align-items: center; /* 交叉轴居中：左右两边垂直对齐 */
  margin-bottom: 20px; /* 与下方内容留 20px 间距 */
}

/* ===================== 主标题 ===================== */
.page-title {
  font-size: 22px; /* 字号 22px */
  color: #1f2d3d; /* 文字颜色：深蓝灰 */
  margin: 0 0 6px 0; /* 外边距：上0 右0 下6px 左0（去掉默认上间距，留底部6px） */
  font-weight: 600; /* 字重 600：半粗体 */
}

/* ===================== 副标题 ===================== */
.page-subtitle {
  margin: 0; /* 去掉默认外边距 */
  font-size: 13px; /* 字号 13px，小字说明 */
  color: #909399; /* 文字颜色：灰色（次要文字） */
}

/* ===================== 统计卡片行（三列网格） ===================== */
.stat-row {
  display: grid; /* 网格布局 */
  grid-template-columns: repeat(3, 1fr); /* 3 列，每列等宽（1fr = 一份） */
  gap: 16px; /* 网格之间的间距 16px（只留缝，不撑外框） */
  margin-bottom: 20px; /* 与下方内容留 20px 间距 */
}

/* ===================== 单张统计卡片 ===================== */
.stat-card {
  background: #fff; /* 卡片白底 */
  border-radius: 8px; /* 圆角 8px */
  padding: 18px 20px; /* 内边距：上下18px 左右20px */
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04); /* 阴影：X偏移0 Y偏移2 模糊12 黑色4%透明 */
  border-left: 4px solid #409eff; /* 左侧 4px 蓝色实线，做"左边色条"装饰 */
}

/* ===================== 卡片里的标签小字 ===================== */
.stat-label {
  font-size: 13px; /* 字号 13px */
  color: #909399; /* 灰色次要文字 */
  margin-bottom: 8px; /* 与下方数字留 8px 间距 */
}

/* ===================== 卡片里的数值大字 ===================== */
.stat-value {
  font-size: 26px; /* 字号 26px，突出显示 */
  font-weight: 700; /* 字重 700：粗体 */
  color: #303133; /* 深灰色主文字 */
}

/* 绿色数值（HTML 里 class="stat-value green" 时生效） */
.stat-value.green {
  color: #67c23a; /* 绿色，覆盖上面的 #303133 */
}

/* 橙色数值（HTML 里 class="stat-value orange" 时生效） */
.stat-value.orange {
  color: #e6a23c; /* 橙色，覆盖上面的 #303133 */
}

/* ===================== 通用卡片容器 ===================== */
.card {
  background: #ffffff; /* 白底 */
  border-radius: 8px; /* 圆角 8px */
  padding: 20px; /* 四边内边距 20px */
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05); /* 阴影：黑色5%透明 */
}

/* ===================== 工具栏（一排按钮/输入框） ===================== */
.toolbar {
  display: flex; /* 横向弹性布局 */
  gap: 10px; /* 子元素之间留 10px 空隙 */
  margin-bottom: 16px; /* 与下方内容留 16px 间距 */
  align-items: center; /* 子元素垂直居中 */
}

/* 分页居中靠右 */
.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* ===================== 抽屉内容加载动画 ===================== */
/* 修复：类名改成 .detail-body，与模板一致 */
.detail-body {
  animation: detailIn 0.4s ease both; /* 整体淡入 + 上移 */
}

@keyframes detailIn {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 让描述表格的每一行依次延迟出现，更有层次 */
.detail-body :deep(.el-descriptions__body tr) {
  animation: rowIn 0.35s ease both;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(1)) {
  animation-delay: 0.05s;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(2)) {
  animation-delay: 0.1s;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(3)) {
  animation-delay: 0.15s;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(4)) {
  animation-delay: 0.2s;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(5)) {
  animation-delay: 0.35s;
}
.detail-body :deep(.el-descriptions__body tr:nth-child(6)) {
  animation-delay: 0.5s;
}

@keyframes rowIn {
  from {
    opacity: 0;
    transform: translateX(12px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 抽屉本身滑出更顺滑（可选，增强“滑入”手感） */
:deep(.el-drawer) {
  transition: transform 0.45s cubic-bezier(0.23, 1, 0.32, 1) !important;
}
:deep(.el-overlay) {
  transition: opacity 0.45s ease !important;
}
</style>
