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
/* ============================================================
   这个 <style scoped> 是 Vue 单文件组件的局部样式块。
   scoped 表示样式只作用于当前组件，不会污染全局样式。
   ============================================================ */

/* 整个页面的最外层容器样式 */
.vault-page {
  /* 页面背景色：浅灰色，常用于后台管理页面的底色 */
  background: #f0f2f5;

  /* 最小高度：视口高度减去 60px（通常是顶部导航栏的高度）
     保证页面内容不足时也能撑满屏幕剩余高度 */
  min-height: calc(100vh - 60px);

  /* 内边距：四周 24px，让内容与页面边缘留出间距 */
  padding: 24px;

  /* box-sizing: border-box 让 padding 包含在宽高计算内，
     避免设置了 padding 后实际尺寸超出预期 */
  box-sizing: border-box;
}

/* 页面头部区域：标题在左，操作按钮/搜索框等在右 */
.page-header {
  /* 使用弹性布局，让子元素横向排列 */
  display: flex;

  /* 两端对齐：第一个子元素靠左，最后一个子元素靠右 */
  justify-content: space-between;

  /* 垂直方向居中对齐 */
  align-items: center;

  /* 头部与下方内容之间的下边距 */
  margin-bottom: 20px;
}

/* 页面主标题样式 */
.page-title {
  /* 取消默认上下边距，下边距设为 6px，方便与副标题留间距 */
  margin: 0 0 6px;

  /* 字体大小 22px */
  font-size: 22px;

  /* 字体颜色：深灰偏蓝，适合标题文字 */
  color: #1f2d3d;
}

/* 页面副标题样式 */
.page-subtitle {
  /* 取消默认边距 */
  margin: 0;

  /* 字体颜色：浅灰色，表示次要信息 */
  color: #909399;

  /* 字体大小 13px，比主标题小 */
  font-size: 13px;
}

/* 统计卡片行：三个统计卡片横向排列 */
.stat-row {
  /* 使用网格布局 */
  display: grid;

  /* 分成 3 列，每列宽度相等（1fr） */
  grid-template-columns: repeat(3, 1fr);

  /* 网格间距 16px */
  gap: 16px;

  /* 与下方主内容区留出下边距 */
  margin-bottom: 20px;
}

/* 单个统计卡片 */
.stat-card {
  /* 白色背景 */
  background: #fff;

  /* 圆角 8px */
  border-radius: 8px;

  /* 内边距 18px */
  padding: 18px;

  /* 左边框：4px 宽的蓝色竖条，用于视觉强调 */
  border-left: 4px solid #409eff;

  /* 阴影：轻微投影，让卡片有浮起感 */
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

/* 统计卡片的标签文字（如“总资产”） */
.stat-label {
  /* 浅灰色文字，表示次要说明 */
  color: #909399;

  /* 字体大小 13px */
  font-size: 13px;

  /* 与下方数值留出 8px 间距 */
  margin-bottom: 8px;
}

/* 统计卡片的数值 */
.stat-value {
  /* 字体大小 26px，突出显示数字 */
  font-size: 26px;

  /* 字体加粗，增强数字的视觉权重 */
  font-weight: 700;
}

/* 绿色文字工具类，可用于表示增长/正常等 */
.green {
  color: #67c23a;
}

/* 橙色文字工具类，可用于表示警告/待处理等 */
.orange {
  color: #e6a23c;
}

/* 主内容区：左侧表格占 2 份，右侧面板占 1 份 */
.main-grid {
  /* 网格布局 */
  display: grid;

  /* 两列：左列 2fr，右列 1fr，即左宽右窄 */
  grid-template-columns: 2fr 1fr;

  /* 网格间距 16px */
  gap: 16px;
}

/* 通用卡片样式 */
.card {
  /* 白色背景 */
  background: #fff;

  /* 圆角 8px */
  border-radius: 8px;

  /* 内边距 20px */
  padding: 20px;

  /* 轻微阴影，形成卡片层次感 */
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 表格卡片专用样式 */
.table-card {
  /* 隐藏溢出内容，避免表格内容撑破圆角卡片 */
  overflow: hidden;
}

/* 表格上方的工具栏（搜索、筛选、按钮等） */
.toolbar {
  /* 与下方表格留出 14px 间距 */
  margin-bottom: 14px;
}

/* 右侧面板容器 */
.side-panel {
  /* 弹性布局，纵向排列 */
  display: flex;

  /* 排列方向：从上到下 */
  flex-direction: column;

  /* 子元素之间间距 16px */
  gap: 16px;
}

/* 卡片内的标题 */
.card-title {
  /* 取消默认边距，下边距 14px */
  margin: 0 0 14px;

  /* 字体大小 16px */
  font-size: 16px;

  /* 字体颜色：深灰色 */
  color: #303133;
}

/* 风险提示卡片的内部样式 */
.risk-card .el-alert {
  /* 每个 Element UI 的 Alert 提示框下方留 8px 间距 */
  margin-bottom: 8px;
}
</style>
