<template>
  <div class="vault-page">
    <h2 class="page-title">款箱管理</h2>

    <div class="card">
      <el-table :data="tableData" style="width: 100%">
        <el-table-column prop="id" label="箱号" width="150" />
        <el-table-column prop="customer" label="所属客户" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.status === '在库' ? 'success' : 'warning'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="详情" width="120" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="goDetail(row)"> 查看详情 </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const tableData = ref([
  { id: 'BX001', customer: '工商银行', status: '在库' },
  { id: 'BX002', customer: '建设银行', status: '押运中' },
])

/// 详细跳转
import { useRouter } from 'vue-router'

const router = useRouter()

const goDetail = (row) => {
  router.push({
    path: '/boxline',
    query: { id: row.id }, // 或者用 params
  })
}
</script>
<style scoped>
.vault-page {
  background-color: #f0f2f5;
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
  font-size: 22px;
  color: #1f2d3d;
  margin: 0 0 6px 0;
  font-weight: 600;
}

.page-subtitle {
  margin: 0;
  font-size: 13px;
  color: #909399;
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
  padding: 18px 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border-left: 4px solid #409eff;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
}

.stat-value.green {
  color: #67c23a;
}
.stat-value.orange {
  color: #e6a23c;
}

.card {
  background: #ffffff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  align-items: center;
}
</style>
