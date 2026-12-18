<template>
  <div class="vault-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">款箱管理</h2>
        <p class="page-subtitle">实时掌握款箱在库、押运与签收状态</p>
      </div>
      <el-button type="primary">新增款箱</el-button>
    </div>

    <!-- 概览 -->
    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-label">款箱总数</div>
        <div class="stat-value">{{ tableData.length }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">在库</div>
        <div class="stat-value green">{{ inStockCount }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">押运中</div>
        <div class="stat-value orange">{{ escortCount }}</div>
      </div>
    </div>

    <div class="main-grid">
      <!-- 表格 -->
      <div class="card table-card">
        <div class="toolbar">
          <el-input
            v-model="keyword"
            placeholder="搜索箱号 / 客户"
            clearable
            style="width: 260px"
          />
        </div>
        <el-table :data="filteredData" stripe border style="width: 100%">
          <el-table-column prop="id" label="箱号" width="130" />
          <el-table-column prop="customer" label="所属客户" />
          <el-table-column prop="status" label="状态" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '在库' ? 'success' : 'warning'" round>
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140" align="center">
            <template #default="{ row }">
              <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 侧边信息 -->
      <div class="side-panel">
        <div class="card">
          <h3 class="card-title">今日押运动态</h3>
          <el-timeline>
            <el-timeline-item timestamp="09:20" type="primary"
              >BX001 已出库，押运车 津A·12345</el-timeline-item
            >
            <el-timeline-item timestamp="10:05" type="warning">BX002 到达建设银行</el-timeline-item>
            <el-timeline-item timestamp="10:30" type="success"
              >BX003 签收完成，入库</el-timeline-item
            >
          </el-timeline>
        </div>

        <div class="card risk-card">
          <h3 class="card-title">风险预警</h3>
          <el-alert title="BX004 押运超时 15 分钟" type="warning" show-icon :closable="false" />
          <el-alert
            title="定位器电量低于 20%"
            type="error"
            show-icon
            :closable="false"
            style="margin-top: 8px"
          />
        </div>
      </div>
    </div>

    <!-- 详情抽屉 -->
    <el-drawer v-model="drawerVisible" title="款箱详情" size="420px">
      <template v-if="currentBox">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="箱号">{{ currentBox.id }}</el-descriptions-item>
          <el-descriptions-item label="客户">{{ currentBox.customer }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ currentBox.status }}</el-descriptions-item>
        </el-descriptions>
        <h4 style="margin: 18px 0 10px">流转记录</h4>
        <el-timeline>
          <el-timeline-item timestamp="08:00">金库出库</el-timeline-item>
          <el-timeline-item timestamp="09:10">装车出发</el-timeline-item>
          <el-timeline-item timestamp="10:20">到达客户网点</el-timeline-item>
        </el-timeline>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const keyword = ref('')
const drawerVisible = ref(false)
const currentBox = ref(null)

const tableData = ref([
  { id: 'BX001', customer: '工商银行', status: '在库' },
  { id: 'BX002', customer: '建设银行', status: '押运中' },
  { id: 'BX003', customer: '农业银行', status: '在库' },
  { id: 'BX004', customer: '中国银行', status: '押运中' },
])

const inStockCount = computed(() => tableData.value.filter((i) => i.status === '在库').length)
const escortCount = computed(() => tableData.value.filter((i) => i.status === '押运中').length)
const filteredData = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return tableData.value
  return tableData.value.filter(
    (i) => i.id.toLowerCase().includes(k) || i.customer.toLowerCase().includes(k),
  )
})

const openDetail = (row) => {
  currentBox.value = row
  drawerVisible.value = true
}
</script>

<style scoped>
.vault-page {
  background: #f0f2f5;
  min-height: calc(100vh - 60px);
  padding: 24px;
  box-sizing: border-box;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.page-title {
  margin: 0 0 6px;
  font-size: 22px;
  color: #1f2d3d;
}
.page-subtitle {
  margin: 0;
  color: #909399;
  font-size: 13px;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 18px;
  border-left: 4px solid #409eff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}
.stat-label {
  color: #909399;
  font-size: 13px;
  margin-bottom: 8px;
}
.stat-value {
  font-size: 26px;
  font-weight: 700;
}
.green {
  color: #67c23a;
}
.orange {
  color: #e6a23c;
}

.main-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}
.card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}
.table-card {
  overflow: hidden;
}
.toolbar {
  margin-bottom: 14px;
}
.side-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card-title {
  margin: 0 0 14px;
  font-size: 16px;
  color: #303133;
}
.risk-card .el-alert {
  margin-bottom: 8px;
}
</style>
