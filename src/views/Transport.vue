<template>
  <!-- 这行是页面最外层容器，内联 style 先给基础内边距15px，后面CSS里会用!important覆盖成更协调的24px -->
  <div class="escort-page" style="padding: 15px">
    <!-- 这行渲染蓝色主按钮，点击后触发openWizard函数，打开创建任务的向导弹窗 -->
    <el-button type="primary" @click="openWizard">创建押运任务</el-button>

    <!-- 任务列表表格组件，绑定pagedList作为数据源，开启边框和斑马纹，设置margin-top撑开顶部按钮和表格的距离，width:100%让表格撑满父容器宽度 -->
    <el-table
      :data="pagedList"
      border
      stripe
      style="margin-top: 15px; width: 100%"
      @row-click="openDetail"
      row-class-name="clickable-row"
    >
      <!-- 第一列：任务单号，prop绑定数据里的orderNo字段，固定宽度180px，单号长度固定不需要自适应 -->
      <el-table-column prop="orderNo" label="任务单号" width="180" />

      <!-- 目的网点列，用min-width代替固定width，这行意思是告诉Element Plus这列至少300px宽，剩下的所有空白空间全归它，彻底干掉右侧大片留白 -->
      <el-table-column label="目的网点" min-width="300">
        <!-- 自定义单元格插槽，拿到当前行row对象，把site数组用斜杠拼接成“工商银行 / 北京分行 / 朝阳支行”这样的完整路径显示出来 -->
        <template #default="{ row }">{{ row.site.join(' / ') }}</template>
      </el-table-column>

      <!-- 款箱数列，固定宽度100px，内容很短不需要自适应 -->
      <el-table-column label="款箱" width="100">
        <!-- 自定义插槽，取当前行boxIds数组的长度，拼接成“X 个”的格式展示 -->
        <template #default="{ row }">{{ row.boxIds.length }} 个</template>
      </el-table-column>

      <!-- 状态列，固定宽度120px，放胶囊标签刚好不挤 -->
      <el-table-column label="状态" width="120">
        <!-- 自定义状态显示插槽，用三元运算符判断状态：押运中用橙色warning标签，待执行用灰色info标签 -->
        <template #default="{ row }">
          <el-tag :type="row.status === 'doing' ? 'warning' : 'info'">
            {{ row.status === 'doing' ? '押运中' : '待执行' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <!-- 核心分页事件：用户点击页码时，把新页码p直接赋值给page变量，触发pagedList自动重新切片数据 -->
    <!-- Element Plus分页组件，background开启内置背景色样式，layout定义要显示的元素：总数、上一页、页码、下一页，
     justify-content让分页靠右对齐 -->
    <el-pagination
      background
      layout="total, prev, pager, next"
      style="margin-top: 15px; justify-content: flex-end"
      :total="list.length"
      :page-size="pageSize"
      :current-page="page"
      @current-change="(p) => (page = p)"
    />
    <!---分页器本身要绑定 page-size 和 total，否则点击可能不生效或只显示 1 页。--->

    <!-- 创建任务的弹窗，v-model双向绑定wizardVisible控制弹窗显隐，设置标题和弹窗宽度640px，加escort-dialog类名是为了让全局样式能命中它，因为Element Plus弹窗默认会挂到body下，scoped样式管不到 -->
    <el-dialog v-model="wizardVisible" title="创建押运任务" width="640px" class="escort-dialog">
      <!-- 步骤条组件，active绑定当前step变量，从0开始计数，align-center让步骤标题居中对齐，finish-status设置完成状态的图标样式为success -->
      <el-steps :active="step" align-center finish-status="success" style="margin-bottom: 20px">
        <!-- 三个步骤节点，分别对应基本信息、分配款箱、确认提交三个向导页面 -->
        <el-step title="基本信息" />
        <el-step title="分配款箱" />
        <el-step title="确认提交" />
      </el-steps>

      <!--同样用 v-bind，把校验规则对象传给表单。

rules 一般是这样的-->
      <!---<el-steps> 是 Element Plus 组件库中的 步骤条（Steps） 组件，用于引导用户按照流程分步完成任务，展示当前进度和步骤状态。--->
      <!-- 第一步表单，v-show控制只有step等于0时才显示这个表单，ref绑定form1Ref用于后续调用Element Plus的表单验证方法 -->
      <el-form v-show="step === 0" ref="form1Ref" :model="form" :rules="rules" label-width="100px">
        <!--给这个表单组件起一个引用名，叫 form1Ref。-->
        <!-- 目的网点表单项，prop绑定site字段，对应rules里的验证规则 -->
        <el-form-item label="目的网点" prop="site">
          <!-- 级联选择器，v-model双向绑定form.site数组，options是网点层级数据，expandTrigger设置hover时展开下一级，不用点击更顺手，width100%撑满表单项宽度 -->
          <el-cascader
            v-model="form.site"
            :options="siteOptions"
            :props="{ expandTrigger: 'hover' }"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <!-- 第二步穿梭框，v-show控制step等于1时显示，v-model双向绑定form.boxIds数组，data是所有可选款箱数据，titles自定义左右两个面板的标题 -->
      <el-transfer
        v-show="step === 1"
        v-model="form.boxIds"
        :data="boxOptions"
        :titles="['可分配款箱', '本任务款箱']"
      />

      <!-- 第三步确认信息描述列表，v-show控制step等于2时显示，column=1单列展示，开启边框 -->
      <el-descriptions v-show="step === 2" :column="1" border>
        <!-- 目的网点描述项，把form.site数组拼接成完整路径展示 -->
        <el-descriptions-item label="目的网点">
          {{ form.site.join(' / ') }}
        </el-descriptions-item>
        <!-- 款箱数量描述项，直接取form.boxIds的长度展示 -->
        <el-descriptions-item label="款箱数量"> {{ form.boxIds.length }} 个 </el-descriptions-item>
      </el-descriptions>

      <!-- 弹窗底部插槽，放操作按钮 -->
      <template #footer>
        <!-- 上一步按钮，只有step大于0时才显示，点击后step减1，切回上一个向导页面 -->
        <el-button v-if="step > 0" @click="step--">上一步</el-button>
        <!-- 下一步按钮，只有step小于2时才显示，类型为主色，点击触发next函数做校验后进入下一步 -->
        <el-button v-if="step < 2" type="primary" @click="next">下一步</el-button>
        <!-- 提交按钮，只有step等于2时才显示，类型为成功绿色，点击触发submit函数提交任务到后端 -->
        <el-button v-else type="success" @click="submit">提交任务</el-button>
      </template>
    </el-dialog>
    <!--2026122511：54增加抽屉的效果--->

    <e1-drawer v-model="detailVisible" title="押运任务详细" size="520px" destroy-on-close>
      <template v-if="currentTask">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="任务单号">{{ currentTask.taskNo }}</el-descriptions-item>
          <el-descriptions-item label="目的网点">{{ currentTask.targetSite }}</el-descriptions-item>

          <el-descriptions-item label="状态"> </el-descriptions-item>
          <el-descriptions-item label="款箱数量">
            {{ currentTask.boxIds?.length || 0 }} 个
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentTask.status === 'doing' ? 'warning' : 'info'">
              {{ currentTask.status === 'doing' ? '押运中' : '待执行' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">款箱明细</el-divider>
        <el-table :data="currentTask.boxes || []" size="small" border>
          <el-table-column prop="key" label="款箱编号" />
          <el-table-column prop="label" label="说明" />
        </el-table>
      </template>
    </e1-drawer>
  </div>
</template>
<!---花括号表示按名字拿，不是拿整个 Vue，只拿这两个函数。--->
<!--
ref：用来定义单个响应式数据，比如数字、字符串、布尔值。

reactive：用来定义对象/数组形式的响应式数据。-->
<script setup>
// 从Vue3核心库导入需要的API：ref定义响应式基础变量，reactive定义响应式对象，computed定义计算属性，onMounted是页面挂载完成后的生命周期钩子
import { ref, reactive, computed, onMounted } from 'vue'
// 导入Element Plus的消息提示组件，用于弹出成功/警告提示
import { defaultInitialZIndex, ElMessage } from 'element-plus'
// 导入封装好的后端接口函数：获取任务列表、创建押运任务
import { getTaskList, createTask } from '../common/escort'

// ========== 列表相关逻辑 ==========
// 定义list响应式数组，用来存从后端拿到的全部押运任务数据
const list = ref([])
// 定义page响应式变量，默认当前页码是1
const page = ref(1)
// 定义pageSize响应式变量，每页固定展示10条数据
const pageSize = ref(10)

// 这行意思是定义计算属性pagedList，它会自动根据page和pageSize，从全量list里切片出当前页要展示的数据，page一变它就自动重新计算，不用手动写更新逻辑
const pagedList = computed(() => {
  // 计算当前页的起始下标，比如第2页就是(2-1)*10=10，从下标10开始取数据
  const start = (page.value - 1) * pageSize.value
  // 用slice切出从start到start+10的10条数据，返回给表格渲染
  return list.value.slice(start, start + pageSize.value)
})

// 定义异步函数fetchList，调用后端接口拉取所有押运任务数据，赋值给list
async function fetchList() {
  const res = await getTaskList()
  list.value = res.data.list
}

// 这行意思是页面挂载完成后，自动执行fetchList函数，页面一打开就加载出任务列表
onMounted(() => {
  fetchList()
})

// ========== 向导弹窗相关逻辑 ==========
// 定义wizardVisible响应式变量，控制创建任务弹窗的显隐，默认关闭
const wizardVisible = ref(false)
// 定义step响应式变量，记录当前向导的步骤索引，从0开始，对应三个步骤0/1/2
const step = ref(0)
// 用reactive定义表单响应式对象form，初始化site为空数组存选中的网点，boxIds为空数组存选中的款箱ID
const form = reactive({ site: [], boxIds: [] })
// 定义form1Ref，绑定模板里的表单ref，用来后续调用表单的validate验证方法
const form1Ref = ref(null)

// 定义表单验证规则，site字段必填，没选网点就提示“请选择网点”，触发时机是change即值变化时
const rules = {
  site: [{ required: true, message: '请选择网点', trigger: 'change' }],
}

// 定义级联选择器的网点层级选项数据，三层结构：银行 -> 分行 -> 支行
const siteOptions = [
  {
    value: '工商银行',
    label: '工商银行',
    children: [
      {
        value: '北京分行',
        label: '北京分行',
        children: [
          { value: '朝阳支行', label: '朝阳支行' },
          { value: '海淀支行', label: '海淀支行' },
        ],
      },
    ],
  },
  {
    value: '建设银行',
    label: '建设银行',
    children: [
      {
        value: '上海分行',
        label: '上海分行',
        children: [{ value: '浦东支行', label: '浦东支行' }],
      },
    ],
  },
]

// 定义穿梭框的可选款箱数据，key是款箱唯一标识，label显示款箱编号、所属银行和金额
const boxOptions = [
  { key: 'BX001', label: 'BX001 · 工商银行 · ¥1,200,000' },
  { key: 'BX002', label: 'BX002 · 建设银行 · ¥860,000' },
  { key: 'BX003', label: 'BX003 · 农业银行 · ¥1,500,000' },
]

// 定义openWizard函数，打开向导弹窗前先重置所有状态：步骤回到0，清空网点和款箱选择，弹窗打开
function openWizard() {
  step.value = 0
  form.site = []
  form.boxIds = []
  wizardVisible.value = true
}

// 定义next下一步函数，做不同步骤的校验后进入下一页
function next() {
  // 如果当前是第0步（基本信息页），调用表单的validate方法验证网点是否已选择
  if (step.value === 0) {
    form1Ref.value.validate((valid) => {
      // 验证通过的话step加1，进入第二步分配款箱
      if (valid) step.value++
    })
    // 如果当前是第1步（分配款箱页），且选中的款箱数量为0，弹出警告提示用户至少选1个
  } else if (step.value === 1 && form.boxIds.length === 0) {
    ElMessage.warning('至少分配 1 个款箱')
    // 其他情况直接step加1，进入第三步确认提交
  } else {
    step.value++
  }
}

// 定义异步submit提交函数，把表单数据传给后端创建任务，成功后弹出提示，关闭弹窗，
// 重新刷新任务列表 `{ site: form.site, boxIds: form.boxIds }`
//  传给后端的参数：站点、款箱 ID 数组
async function submit() {
  await createTask({ site: form.site, boxIds: form.boxIds })
  ElMessage.success('创建成功')
  wizardVisible.value = false
  fetchList()
}

// ========== 新增：详情抽屉相关 ==========
const detailVisible = ref(false)
const currentTask = ref(null)

function openDetail(row) {
  detailVisible.value = true
  // 把行数据补充成详情对象
  currentTask.value = {
    ...row,
    boxes: boxOptions.filter((item) => row.boxIds?.includes(item.key)),
  }
}
</script>

<style scoped>
/* ================= 变量与页面底 ================= */

/* ========== 页面最外层容器样式 ========== */
.escort-page {
  /* 定义全局品牌色变量，后面所有用到主色调的地方都引用它，要改主题色只改这一处就行 */
  --brand: #165dff;
  /* 定义品牌深色变量，用于hover状态和阴影 */
  --brand-dark: #0e42cc;
  /* 页面最小高度撑满父容器，不会出现底部留白 */
  min-height: 100%;
  /* !important强制覆盖模板里的内联padding:15px，改成更协调的24px边距 */
  padding: 24px !important;

  /*****加上 `!important`**
它是一个 “破格标记”，跳出普通权重对比：

- 只要一条样式带有 `!important`，它的优先级会拉高；
- 想要覆盖一条带 `!important` 的规则： */
  /* 页面背景设为浅灰蓝，比纯白更护眼，现代后台常用配色 */
  background: #f5f7fa;
  /* 盒模型设为border-box，内边距不会撑大容器总宽度 */
  box-sizing: border-box;
  /* 全局文本主色，深灰黑不刺眼 */
  color: #1d2129;
  /* 优先加载苹果系统字体、苹方、微软雅黑，保证跨平台显示统一 */
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ========== 主按钮样式 ========== */
.escort-page .el-button--primary {
  /* 按钮内边距，上下11px左右22px，尺寸更饱满 */
  padding: 11px 22px;
  /* 去掉Element Plus默认边框，避免和渐变背景冲突 */
  border: none;
  /* 按钮圆角8px，现代UI常用的柔和圆角大小 */
  border-radius: 8px;
  /* 按钮字号14px，和全局正文对齐 */
  font-size: 14px;
  /* 字重600加粗，按钮文字更醒目 */
  font-weight: 600;
  /* 字间距1px，按钮文字不会挤在一起 */
  letter-spacing: 1px;
  /* 蓝紫色渐变背景，比纯单色更有质感 */
  background: linear-gradient(135deg, #2f73ff 0%, #0e42cc 100%);
  /* 按钮底部加柔和投影，产生悬浮层次感 */
  box-shadow: 0 4px 12px rgba(22, 93, 255, 0.35);
  /* 所有过渡动画0.2秒，鼠标悬停时变化更丝滑 */
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
/* 鼠标悬停主按钮时的状态 */
.escort-page .el-button--primary:hover {
  /* 按钮向上浮起2px，模拟点击前的动态反馈 */
  transform: translateY(-2px);
  /* 保持渐变背景不变，避免hover时颜色跳变 */
  background: linear-gradient(135deg, #2f73ff 0%, #0e42cc 100%);
  /* 悬停时投影变大变深，强化悬浮感 */
  box-shadow: 0 8px 20px rgba(22, 93, 255, 0.45);
}

/* ========== 表格容器卡片化样式 ========== */
.escort-page .el-table {
  /* !important强制覆盖模板内联margin-top:15px，改成16px间距更协调 */
  margin-top: 16px !important;
  /* 表格整体圆角12px，做成卡片样式，告别直角老界面 */
  border-radius: 12px;
  /* 溢出隐藏，让表格内容不会超出圆角边界 */
  overflow: hidden;
  /* !important强制去掉Element Plus默认的表格外边框 */
  border: none !important;
  /* 表格外层加柔和阴影，从背景里浮出来，卡片感更强 */
  box-shadow: 0 4px 20px rgba(29, 33, 41, 0.08);
  /* 覆盖Element Plus内置变量，把表格边框色设为透明，彻底去掉竖线 */
  --el-table-border-color: transparent;
  /* 覆盖内置变量，表头背景色设为浅蓝 */
  --el-table-header-bg-color: #eef3ff;
  /* 覆盖内置变量，鼠标悬停行的背景色设为淡蓝 */
  --el-table-row-hover-bg-color: #eaf1ff;
}
/* 表头单元格样式 */
.escort-page .el-table th.el-table__cell {
  /* 表头行高54px，比默认更高更舒展 */
  height: 54px;
  /* !important强制覆盖内置样式，表头背景浅蓝 */
  background: #eef3ff !important;
  /* 表头文字用品牌蓝色，一眼就能区分表头和内容 */
  color: var(--brand);
  /* 字号13px，比正文略小 */
  font-size: 13px;
  /* 字重700加粗，表头更醒目 */
  font-weight: 700;
  /* 字间距0.5px，表头文字更舒展 */
  letter-spacing: 0.5px;
  /* !important强制把表头下边框改成2px粗的品牌浅蓝，替代原来的细灰线，层次感更强 */
  border-bottom: 2px solid #d6e2ff !important;
}
/* 表格内容单元格样式 */
.escort-page .el-table td.el-table__cell {
  /* 内容行高58px，比默认更宽松，不会挤眼睛 */
  height: 58px;
  /* 单元格上下内边距8px，左右0，靠表格自带的padding控制横向间距 */
  padding: 8px 0;
  /* 内容文字中灰色，比表头浅，主次分明 */
  color: #4e5969;
  /* 字号14px，和全局正文统一 */
  font-size: 14px;
  /* 单元格下边框设为浅灰细线，只留横向分隔线 */
  border-bottom: 1px solid #f0f2f5;
}
/* 第一列任务单号单元格样式 */
.escort-page .el-table .el-table__cell:first-child .cell {
  /* 单号文字加粗，加深颜色，让第一列作为行标识更突出 */
  font-weight: 600;
  color: #1d2129;
}
/* 斑马纹行样式 */
.escort-page .el-table__row--striped .el-table__cell {
  /* 斑马纹行背景设为极浅的蓝白，比默认灰色更柔和 */
  background: #fafbff;
}
/* 鼠标悬停行样式 */
.escort-page .el-table__body tr:hover > .el-table__cell {
  /* !important强制覆盖内置样式，悬停行背景设为淡蓝，反馈更明显 */
  background: #eaf1ff !important;
}
/* 清除所有表格竖线和多余边框 */
.escort-page .el-table--border .el-table__cell,
.escort-page .el-table--border::after,
.escort-page .el-table::before,
.escort-page .el-table__inner-wrapper::before {
  /* 所有竖线边框设为透明，彻底去掉老气的网格线 */
  border-right: none !important;
  /* 所有伪元素背景设为透明，避免残留细线 */
  background: transparent !important;
}
/* 表格最后一行单元格样式 */
.escort-page .el-table__body tr:last-child td.el-table__cell {
  /* 最后一行去掉下边框，和表格底部圆角无缝衔接 */
  border-bottom: none;
}

/* ========== 状态胶囊标签样式 ========== */
.escort-page .el-tag {
  /* 标签高度28px，胶囊形态更饱满 */
  height: 28px;
  /* 左右内边距14px，文字和边框留足空隙 */
  padding: 0 14px;
  /* 圆角999px，做成完全圆角的胶囊形状，告别直角小标签 */
  border-radius: 999px;
  /* 字号12px，标签文字小巧精致 */
  font-size: 12px;
  /* 字重600加粗，标签文字更清晰 */
  font-weight: 600;
  /* 行高26px，文字在胶囊里垂直居中 */
  line-height: 26px;
}
/* 押运中橙色标签样式 */
.escort-page .el-tag--warning {
  /* 浅橙色背景，不刺眼 */
  background: #fff3e0;
  /* 橙色边框，和背景同色系 */
  border-color: #ffb74d;
  /* 深橙色文字，对比度足够 */
  color: #e65100;
}
/* 待执行灰色标签样式 */
.escort-page .el-tag--info {
  /* 浅灰背景，中性不抢视线 */
  background: #eef0f3;
  /* 浅灰边框 */
  border-color: #d9dde3;
  /* 中灰色文字 */
  color: #5b6675;
}

/* ========== 分页组件样式 ========== */
.escort-page .el-pagination {
  /* !important强制覆盖模板内联margin-top:15px，改成20px间距更宽松 */
  margin-top: 20px !important;
  /* 分页文字字重500加粗，更清晰 */
  font-weight: 500;
}
/* 分页页码、上一页、下一页按钮样式 */
.escort-page .el-pagination.is-background .el-pager li,
.escort-page .el-pagination.is-background .btn-prev,
.escort-page .el-pagination.is-background .btn-next {
  /* 按钮最小宽度34px，不会挤在一起 */
  min-width: 34px;
  /* 按钮高度34px，正方形按钮更协调 */
  height: 34px;
  /* 行高32px，文字垂直居中 */
  line-height: 32px;
  /* 按钮圆角8px，和页面其他元素圆角统一 */
  border-radius: 8px;
  /* 按钮背景白色，比Element Plus默认的浅灰更干净 */
  background: #fff;
  /* 浅灰色边框，白色背景上有清晰边界 */
  border: 1px solid #e0e3e8;
  /* 按钮文字中灰色，不抢主视线 */
  color: #5b6675;
}
/* 当前激活页码样式 */
.escort-page .el-pagination.is-background .el-pager li.is-active {
  /* 用和主按钮一样的蓝紫色渐变背景，视觉统一 */
  background: linear-gradient(135deg, #2f73ff, #0e42cc);
  /* 去掉边框，渐变背景不需要额外描边 */
  border-color: transparent;
  /* 激活页码文字白色，对比度最高 */
  color: #fff;
  /* 字重700加粗，当前页码一眼就能找到 */
  font-weight: 700;
}

/* ========== 弹窗样式（独立类名，不受scoped限制） ========== */
.escort-dialog {
  /* 弹窗整体圆角16px，大弹窗用大圆角更柔和 */
  border-radius: 16px;
  /* 溢出隐藏，弹窗内容不会超出圆角边界 */
  overflow: hidden;
}
/* 弹窗头部样式 */
.escort-dialog .el-dialog__header {
  /* 去掉Element Plus默认的外边距 */
  margin: 0;
  /* 头部内边距20px上下，24px左右 */
  padding: 20px 24px;
  /* 头部用浅蓝到白的渐变背景，和页面主题呼应 */
  background: linear-gradient(135deg, #eef3ff 0%, #ffffff 100%);
  /* 底部加浅灰分隔线，把头和内容区分开 */
  border-bottom: 1px solid #eef0f3;
}
/* 弹窗标题样式 */
.escort-dialog .el-dialog__title {
  /* 标题字号17px，比正文大 */
  font-size: 17px;
  /* 字重700加粗，标题醒目 */
  font-weight: 700;
  /* 标题文字深灰黑，对比度最高 */
  color: #1d2129;
}
/* 弹窗内容区样式 */
.escort-dialog .el-dialog__body {
  /* 内容区内边距24px，四周留足空隙 */
  padding: 24px;
}
/* 弹窗底部按钮区样式 */
.escort-dialog .el-dialog__footer {
  /* 底部内边距14px上下，24px左右 */
  padding: 14px 24px;
  /* 底部背景浅灰，和内容区区分开 */
  background: #fafbfc;
  /* 顶部加浅灰分隔线，把内容区和按钮区分开 */
  border-top: 1px solid #eef0f3;
}

/* ========== 向导步骤条样式 ========== */
.escort-dialog .el-steps {
  /* 步骤条内边距20px上，8px左右，12px下 */
  padding: 20px 8px 12px;
  /* 步骤条整体加浅蓝背景卡片，和弹窗其他内容区分开 */
  background: #f7f9ff;
  /* 卡片圆角10px，和页面其他元素统一 */
  border-radius: 10px;
}
/* 当前进行中步骤的标题样式 */
.escort-dialog .el-step__title.is-process {
  /* 进行中标题用品牌蓝色，一眼就能看到当前在第几步 */
  color: var(--brand);
  /* 字重700加粗，强化当前步骤的存在感 */
  font-weight: 700;
}
/* 当前进行中步骤的图标样式 */
.escort-dialog .el-step__head.is-process .el-step__icon {
  /* 图标文字颜色用品牌蓝 */
  color: var(--brand);
  /* 图标边框颜色用品牌蓝，和文字统一 */
  border-color: var(--brand);
}

/* ========== 穿梭框样式 ========== */
.escort-dialog .el-transfer-panel {
  /* 穿梭框面板宽度250px，内容不会挤成窄条 */
  width: 250px;
  /* 面板圆角10px，和页面其他元素统一 */
  border-radius: 10px;
}
/* 穿梭框面板头部样式 */
.escort-dialog .el-transfer-panel__header {
  /* 头部背景浅蓝，和步骤条卡片背景呼应 */
  background: #eef3ff;
}
/* 穿梭框中间箭头按钮样式 */
.escort-dialog .el-transfer__button {
  /* 箭头按钮圆角6px，小巧精致 */
  border-radius: 6px;
}

/* 保留你原来的样式不变，只加一行鼠标手型 */
.clickable-row {
  cursor: pointer;
}
</style>
