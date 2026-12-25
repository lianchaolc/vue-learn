# ✅ 你的 Vite+Vue3 项目启动完整步骤（就是你现在这个 proLearn）

> 你刚才页面 `localhost:5173/test` 已经跑成功，说明环境没问题，我给你标准化流程，以后关掉终端之后重新启动就按这个来

## 1. 打开 VSCode 的【终端】（就是下面那个面板）

⚠️ 重点：**终端路径必须在项目根目录（proLearn 文件夹里面，能看到 package.json）**
看左边资源管理器，根目录文件：`package.json`、`index.html`、`src` 这些，不要进到 src 里面！

## 2. 第一次拉代码 / 换电脑：先安装依赖（只需要执行一次）

```
npm install
```

- 作用：读取 `package.json`，下载 vue、vue-router、vite 所有包
- 已经装过、有 `node_modules` 文件夹，**这条不用再跑**

## 3. 启动开发服务（日常写代码，每次都执行这个）

```
npm run dev
```

回车之后，终端会输出类似：

```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

直接点链接，或者浏览器打开 `http://localhost:5173` 就能访问，和你刚才一样。

> 你访问 `/test` 就是：`http://localhost:5173/test`

## 4. 其他常用命令（后面会用到）

```
# 打包上线（把代码编译成静态文件，给后端部署）
npm run build

# 打包之后，本地预览打包产物
npm run preview
```

## 5. 写代码期间

- 不用重启服务！Vite 自带 HMR（热更新），你保存 `.vue` 文件，浏览器自动刷新，就是你终端看到的 `hmr update`
- 想停止服务：终端窗口按 `Ctrl + C`

## 6. 常见报错排查

1. `'npm' 不是内部或外部命令` → 没有装 Node.js，去官网下载 node 安装
2. `Cannot find module` / 红报错 → 漏执行 `npm install`
3. 端口 5173 被占用 → 启动命令改成 `npm run dev -- --port 5174` 换端口
4. 终端路径不对（在 src 里面执行）→ 先 `cd ..` 返回根目录

## 7. 快速记忆

- 新装项目 / 换电脑：`npm install`（一次）
- 每天写代码：`npm run dev`
- 停止：`Ctrl + C`

现在你可以直接在终端敲 `npm run dev` 启动，然后我们就开始路线里第一个任务：写 FormDemo 表单页面！
要不要我直接把 FormDemo.vue 代码 + 路由配置给你？

####

2026.11.10

# 标：搭建后台管理风格导航框架（适配你现金押运系统风格）

结构：**顶部导航栏 + 左侧侧边菜单 + 右侧主内容区（<router-view>放页面）**

#####

# 为什么刚才我们没有用 Element‑Plus 布局组件？

先区分两件事：**你项目可以装 Element‑Plus，只是当前这个页面我给你写的是「手写原生布局」，没有用它的 `<el‑layout>` / `<el‑header>` / `<el‑aside>` 组件**。

## 1、两种实现方式对比

### 方式 A：手写布局（现在代码的方案）

就是你这份代码：自己写 `div + flex`，class：`.layout-wrap`、`.top-header`、`.left‑aside`。

```
<header class="top-header">顶部</header>
<aside class="left-aside">侧边</aside>
```

✅优点

1. **零依赖约束**，布局完全自己掌控，想改什么颜色、尺寸、间距直接改 CSS，不受组件库默认样式干扰。
2. 理解原理，适合练习 Vue 基础布局，明白 flex 怎么实现后台框架。
3. 样式修改简单，不需要写大量 `:deep()` 和 `!important` 去覆盖组件库自带样式。
   2026.11.11
   #打开visual studio 的工作区间总是 终端路径总是打开位置不正确无法运行 、
   解决方法
   一句话先说清楚：
   VS Code 的 `${workspaceFolder}` 就是**你打开的工作区根目录（proLearn）**，`terminal.integrated.cwd` 是用来指定【新终端默认启动目录】的配置项。

### 拆开讲原因

1. **默认规则**
   你打开的是 `proLearn` 这个文件夹，VS Code 默认新开终端，就直接落在 `proLearn` 这一层。
   但是你的 vite 项目（带 package.json、src、router 的）藏在它的子文件夹 `vueprovone` 里面。
   npm 命令**必须在包含 package.json 的目录执行**，外层目录执行就会报错，找不到脚本。
2. **这个配置的作用**

```
"terminal.integrated.cwd": "${workspaceFolder}/vueprovone"
```

含义：

> 工作区根目录 + `/vueprovone`，自动拼接成完整路径
> 新开终端的时候，自动 cd 到 `proLearn/vueprovone`，不用你手动敲 cd。

3. 为什么不直接写死绝对路径 `D:\Cenlent_Code\...`

- 写死绝对路径：换电脑、移动整个项目文件夹，配置直接失效，很僵硬
- 用 `${workspaceFolder}` 变量：**整个 proLearn 文件夹随便挪位置，配置依然能用**，属于项目自带配置，给别人拷贝项目过去也能正常生效。

4. 适用边界（理解这个就不会踩坑）
   这个配置**只对当前这个工作区（proLearn）生效**，你打开别的代码文件夹不受影响，不会干扰别的项目。

代码备份出bug

<template>
  <div class="demo-wrap">
    <div class="demo-header">顶部测试头部</div>
    <div class="demo-body">
      <aside class="demo-aside">侧边栏</aside>
      <main class="demo-content">内容区域</main>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.demo-wrap {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ccc;
}
.demo-header {
  height:60px;
  background:#1677ff;
  color:white;
}
.demo-body {
  flex:1;
  display:flex;
}
.demo-aside {
  width:200px;
  background:#333;
  color:#fff;
}
.demo-content {
  flex:1;
  background:#f5f7fa;
}
</style>

---

- template 内注释：`<!-- 注释 -->`
- style (css) 内注释：`/* 注释 */`
- script 内注释：`// 单行` / `/*多行*/`
- template、script、style**标签外面不能写任何注释或代码**。

2026.11.28
封装

# 理解：为什么要封装？

如果你每个页面都写一遍：

```
import axios from 'axios'
axios.get('http://xxx.xxx/api/xxx', {
  headers: { Authorization: `Bearer ${token}` }
})
```

问题：

1. 每个组件都要写一遍 token
2. 后端地址改了，所有页面都要改链接
3. 报错每个页面都单独写判断，代码重复

👉 封装就是**抽成一个公共工具**，只写一次配置，全项目复用。

2026.12.1 登陆页面代码
import { createRouter, createWebHistory } from 'vue-router'

// 引入你的组件
import Login from '@/views/Login.vue'
import Box from '@/views/Box.vue'
import Transport from '@/views/Transport.vue'
import SystemUser from '@/views/SystemUser.vue'
import Home from '@/views/Home.vue'
import netRequest from '@/views/NR.vue'
import Customer from '@/views/Customer.vue'

const routes = [
// 1. 登录页
{
path: '/login',
name: 'Login',
component: Login
},

// 2. 系统内部页面
{
path: '/home', // 建议把主页的路由改为 /home，避免跟根路径冲突
name: 'Home',
component: Home
},
{
path: '/box',
name: 'box',
component: Box
},
{
path: '/transport',
name: 'transport',
component: Transport
},
{
path: '/systemUser',
name: 'systemUser',
component: SystemUser
},
{
path: '/NR',
name: 'NR',
component: netRequest
},
{
path: '/customer',
name: 'Customer',
component: Customer
},

// 3. 根路径重定向（只能写这一个！）
// 当用户打开 http://localhost:5173/ 时，自动跳到 /login
{
path: '/',
redirect: '/login'
}
]

const router = createRouter({
history: createWebHistory(import.meta.env.BASE_URL),
routes
})

// （强烈建议加上这个路由守卫，防止没登录就乱进页面）
router.beforeEach((to, from, next) => {
const token = localStorage.getItem('token')

// 如果去的是登录页，放行
if (to.path === '/login') {
next()
} else {
// 如果没 Token，踢回登录页；有 Token，放行
if (!token) {
next('/login')
} else {
next()
}
}
})

export default router

###2026.12.4 vue基础组件学习
<script setup>
import { ref } from 'vue'
// ref 创建一个响应式变量,show 变化时页面会自动更新
const show = ref(false)  // show 默认 false,表示"不显示"
</script>

<template>
  <button @click="show = !show">切换</button>
  <!-- @click 点击时把 show 取反:false→true,true→false -->

  <Transition name="fade">
    <!-- Transition 是 Vue 内置组件,包裹的元素显示/隐藏时会套用动画 -->
    <!-- name="fade" 表示使用下面 CSS 里以 fade- 开头的动画类名 -->
    <p v-if="show">Hello Vue</p>
    <!-- v-if="show":只有 show 为 true 时才渲染这个 p -->
  </Transition>
</template>

<style>
/* 进入/离开的"过渡过程"阶段:规定动画时长和方式 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;  /* 透明度 0.5 秒渐变 */
}
/* 进入前 和 离开后 的状态:完全透明 */
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>

<!-- 父组件 -->
<template>
  <Suspense>
    <template #default>
      <YourAsyncChild />
    </template>
    <template #fallback>
      <p>Loading...</p>
    </template>
  </Suspense>
</template>

2026.12.18

插槽

插槽（Slot）其实特别简单：就是组件提前留好的一个“坑位”，让你自己往里塞 HTML
所以它留了一个默认坑位，名字叫 default。

如果你不填这个坑：
<el-table-column prop="status" label="状态" />

它就用默认方式：直接把 prop="status" 对应的文字打印出来。

如果你要自己填坑：

<el-table-column prop="status" label="状态">
  <template #default="scope">
    <!-- 你塞进来的自定义 HTML 放这里 -->
  </template>
</el-table-column>
# 看版本的命令

npm ls vue vue-router

npm ls vue
Vue：3.5.45

vue-router：5.4.0

Element Plus：2.14.9

Vite：@vitejs/plugin-vue@6.0.10

从 vue-router 这个路由库里，导入 createRouter 和 createWebHistory 两个函数。
const router = createRouter({
history: createWebHistory(),
routes
})

2026.12.22

日志记录

// 记录操作日志的通用函数
export function recordLog(action, target, detail) {
// 从本地存储拿当前登录人信息（你系统里应该有）
const user = JSON.parse(localStorage.getItem('user') || '{}')

const log = {
operator: user.name || '未知用户', // 谁
time: new Date().toLocaleString(), // 什么时间
action: action, // 做了什么，比如"新增"、"修改状态"
target: target, // 对哪个对象，比如"款箱 BX001"
detail: detail // 具体内容
}

console.log('操作日志：', log)

// 关键：把日志发给后端保存（不然刷新页面就没了）
// 这里用 fetch 举例，你项目里如果用了 axios 就换成 axios.post
fetch('/api/logs', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(log)
})
}
2026.12.22
css 方便记忆

一、总口诀（先背这个）
文档流是基础，浮动清除要记住；
定位脱离文档流，父子相对子绝对；
Flex 一维排一排，Grid 二维格子开；
居中三招最常用，响应式靠媒体查

二、Display 基础
值 作用 记忆
block 独占一行，可设宽高 块级：div、p、h1
inline 不换行，宽高无效 行内：span、a
inline-block 不换行，可设宽高 行内块：按钮、输入框
none 隐藏且不占位 消失
flex 弹性布局（一维） 现代主流
grid 网格布局（二维） 复杂行列
隐藏对比：display:none 不占位；visibility:hidden 占位但看不见；opacity:0 占位且可点。

三、居中大全（背这 5 个够用）

1. 块级水平居中

css
.box { margin: 0 auto; width: 200px; } 2. 行内/文字水平垂直居中

css
.box { text-align: center; line-height: 100px; height: 100px; } 3. Flex 水平垂直居中（最推荐）

css
.parent {
display: flex;
justify-content: center; /* 主轴水平居中 _/
align-items: center; /_ 交叉轴垂直居中 */
} 4. Grid 居中（两行搞定）

css
.parent {
display: grid;
place-items: center;
} 5. 绝对定位居中（万能）

css
.parent { position: relative; }
.child {
position: absolute;
top: 50%; left: 50%;
transform: translate(-50%, -50%);
}
口诀：Flex 居中看 justify 和 align；绝对居中靠 50% 加 translate。

四、Flex 布局（一维，重点背）
容器属性（父元素）

css
.parent {
display: flex;
flex-direction: row; /* 主轴方向：row | column _/
justify-content: center; /_ 主轴对齐：flex-start | center | space-between | space-around _/
align-items: center; /_ 交叉轴对齐：stretch | center | flex-start _/
flex-wrap: wrap; /_ 换行：nowrap | wrap _/
gap: 10px; /_ 间距（现代写法） */
}
子项属性

css
.child {
flex: 1; /* 简写：flex-grow:1; flex-shrink:1; flex-basis:0 _/
align-self: center; /_ 单独覆盖交叉轴对齐 _/
order: 2; /_ 排序 */
}
记忆：主轴 justify，交叉 align；子项 flex 抢空间，gap 管间距。

五、Grid 布局（二维，背常用）
css
.parent {
display: grid;
grid-template-columns: repeat(3, 1fr); /* 三列等分 _/
grid-template-rows: 100px auto;
gap: 16px;
place-items: center; /_ 单元格内容居中 */
}
跨列跨行

css
.child {
grid-column: 1 / 3; /* 从第1列到第3列前，跨2列 */
grid-row: 1 / 2;
}
记忆：repeat 等分，fr 是份数，gap 管间距，place-items 管居中。

六、定位 Position
值 参照物 是否脱离文档流 常用场景
static 默认 否 普通
relative 自身原位置 否（占位） 给子元素做参照
absolute 最近非 static 祖先 是 弹窗、角标、居中
fixed 浏览器视口 是 顶部导航、返回顶部
sticky 滚动到阈值后固定 否 吸顶表头
口诀：子绝父相（子 absolute，父 relative）。

七、浮动与清除（老知识，应付兼容）
css
.float-left { float: left; }

/* 清除浮动三招 _/
.clearfix::after {
content: "";
display: table;
clear: both;
}
/_ 或者父元素 _/
.parent { overflow: hidden; }
/_ 或者 _/
.parent { display: flow-root; } /_ 现代推荐 */
口诀：浮动脱离文档流，父塌陷要清除；clear:both 或 overflow:hidden。

八、响应式与视口单位
css
@media (max-width: 768px) {
.box { width: 100%; }
}
常用单位记忆：

px 固定

% 相对父元素

vw/vh 相对视口宽高（100vw = 满屏宽）

rem 相对根字体（配合 html font-size 做适配）

fr Grid 专用份数

口诀：媒体查询断点切，vw vh 跟屏幕，rem 跟根字，fr 分格子。

九、常见布局速查（直接套）

1. 两栏：左固定右自适应

css
.parent { display: flex; }
.left { width: 200px; }
.right { flex: 1; } 2. 三栏：左右固定中间自适应

css
.parent { display: flex; }
.left, .right { width: 200px; }
.center { flex: 1; } 3. 卡片网格（三列自适应）

css
.grid {
display: grid;
grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
gap: 16px;
} 4. 顶部导航 + 侧边栏 + 内容（你截图那种后台布局）

css
.layout {
display: grid;
grid-template-rows: 60px 1fr;
grid-template-columns: 200px 1fr;
grid-template-areas:
"header header"
"sidebar main";
height: 100vh;
}
.header { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main { grid-area: main; overflow: auto; }

十、背诵卡片（考前/面试前看这个）
居中五招：margin auto、text-align+line-height、flex 居中、grid place-items、absolute+translate。

Flex：容器 display:flex，主轴 justify-content，交叉轴 align-items，子项 flex:1。

Grid：grid-template-columns: repeat(3,1fr)，gap，place-items:center。

定位：子绝父相；fixed 视口；sticky 吸顶。

清除浮动：::after { content:""; display:table; clear:both; }。

响应式：@media (max-width:768px)，单位 vw/vh/rem/fr。

后台布局：Grid 的 grid-template-areas 最清晰。

押运员车量
<template> 所有 HTML 放这里（表格、按钮、弹窗都平铺）
<script>    只能有一个 data()、一个 created、一个 methods
            → data 里：原来向导的变量 + 列表的变量，全写进同一个对象
            → methods 里：fetchList、next、submit 平铺，逗号分隔
<style>     可选




2026.12.25 vue 获取值

```
// common/export.js
export const pageSize = 10
export const taskStatusMap = { 0: '待处理', 1: '已完成' }
export function getTaskList() {}
export class TaskService {}
export default '默认值'
```

导入写法：

```
// 常量、对象、函数、类都可以
import { pageSize, taskStatusMap, getTaskList, TaskService } from '../common/export'
import defaultVal from '../common/export'
```

可以导入的类型清单：

- ✅ 普通变量、常量（数字、字符串、布尔）
- ✅ 对象、数组
- ✅ 函数、箭头函数
- ✅ class 类
- ✅ 枚举（TS）
- ✅ 其他模块再导出的类型、接口（TS 类型，仅编译期）

原理：`import` 是拿模块里 `export` 暴露出来的**任意合法 JS 值**，不是只能拿函数。

原理：`import` 是拿模块里 `export` 暴露出来的**任意合法 JS 值**，不是只能拿函数。

限制两点：

1. 必须在目标文件里写了 `export` 导出；没导出的拿不到；
2. 它是在模块加载时拿到这个值，不是 “运行时读文件文本”。
ref 把值包在一个对象里，所以要通过 .value 访问。

reactive 直接对对象做代理，所以直接改属性。
