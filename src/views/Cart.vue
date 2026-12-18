<template>
  <div class="cart-page">
    <h3>购物车管理</h3>
    <div v-if="loading" class="loading-tip">加载中...</div>
   
    <div class="table-wrap">
      <table>
        <colgroup>
          <col style="width:60px" />
          <col style="width:80px" />
          <col style="min-width:220px" />
          <col style="width:100px" />
          <col style="width:90px" />
          <col style="width:100px" />
        </colgroup>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                :checked="isAllChecked"
                :disabled="loading || cartList.length === 0"
                @change="onCheckAll($event.target.checked)"
              />
            </th>
            <th>图片</th>
            <th>商品名称</th>
            <th>单价</th>
            <th>数量</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <!-- 修复：正确使用 tr > td 结构，并用 item.shopcar_id 作为 key -->
          <tr v-for="item in cartList" :key="item.shopcar_id">
            <td>
              <input
                type="checkbox"
                :value="Number(item.shopcar_id)"
                v-model="selectedIds"
              />
            </td>
            <td>
              <img
    class="goods-img"
    :src="item.shopcarimage"
    alt="商品图"
    @error="$event.target.src='https://picsum.photos/60/60'"/>
            </td>
            <td class="text-left">{{ item.shopcarname }}</td>
            <td>{{ formatPrice(item.shopcarprice) }}</td>
            <td>{{ item.shopcarcounts }}</td>
            <td>
              <button class="btn-del" @click="handleDel(item.shopcar_id)">删除</button>
            </td>
          </tr>
          <tr v-if="cartList.length === 0 && !loading">
            <td colspan="6" class="empty-tip">购物车暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="batch-bar" v-if="cartList.length > 0">
      <button class="btn-batch-del" @click="handleBatchDel" :disabled="selectedIds.length === 0 || loading">
        批量删除（已选 {{ selectedIds.length }} 条）
      </button>
    </div>

    <div class="pager">
      <button @click="prevPage" :disabled="pageNum <= 1 || loading">上一页</button>
      <span>第 {{ pageNum }} 页</span>
      <button @click="nextPage" :disabled="isLastPage || loading">下一页</button>
      <span>共 {{ total }} 条</span>
      <span style="margin-left: 16px;">每页显示：</span>
      <select v-model.number="pageSize" @change="handlePageSizeChange" :disabled="loading">
        <option :value="2">2 条</option>
        <option :value="5">5 条</option>
        <option :value="10">10 条</option>
        <option :value="20">20 条</option>
        <option :value="50">50 条</option>
      </select>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'

const cartList = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const loading = ref(false)
const selectedIds = ref([])

// 全选判断（保持使用 shopcar_id）
const isAllChecked = computed(() => {
  if (cartList.value.length === 0) return false
  return cartList.value.every(i => selectedIds.value.includes(Number(i.shopcar_id)))
})

const onCheckAll = (checked) => {
  if (checked) {
    selectedIds.value = cartList.value.map(i => Number(i.shopcar_id))
  } else {
    selectedIds.value = []
  }
}

const isLastPage = computed(() => {
  if (total.value === 0) return true
  return pageNum.value * pageSize.value >= total.value
})

const formatPrice = (val) => {
  const num = Number(val) || 0
  return num.toFixed(2)
}

let requestSeq = 0
const getCartList = async () => {
  const seq = ++requestSeq
  loading.value = true
  try {
    const res = await fetch(
      `http://localhost:8088/shop-car?pageNum=${pageNum.value}&pageSize=${pageSize.value}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' }
      }
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (seq !== requestSeq) return
    
    if (json.code === 200) {
      // 1. 先赋值
      cartList.value = json.data.list
      total.value = json.data.total
      selectedIds.value = [] // 清空选中
      
      // 2. 赋值之后再打印，你现在去控制台看，一定有 4 个数字了
      console.log('当前列表的 ID 数组：', cartList.value.map(i => i.shopcar_id))
    } else {
      alert(`请求提示：${json.msg || '获取列表失败'}`)
    }
  } catch (err) {
    if (seq !== requestSeq) return
    console.error('请求失败：', err)
    alert('网络异常，获取购物车列表失败')
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

const handleDel = async (id) => {
  if (!confirm('确定删除？')) return
  if (loading.value) return
  loading.value = true
  
  try {
    // 🚀 用 POST 请求，把 id 放在数组里作为 body 传过去
    const res = await fetch(`/DeleteShopCarall`, {
      method: 'POST', // 👈 改成 POST
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json' // 👈 告诉后端传的是 JSON
      },
      body: JSON.stringify([id]) // 👈 传一个包含单个 ID 的数组，例如 [11118]
    })
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    
    if (json.code === 200) {
      if (cartList.value.length === 1 && pageNum.value > 1) {
        pageNum.value--
      } else {
        await getCartList()
      }
    } else {
      alert(json.msg || '删除失败')
    }
  } catch (err) {
    console.error('删除失败', err)
    alert('网络异常，删除失败')
  } finally {
    loading.value = false
  }
}

const prevPage = () => {
  if (pageNum.value > 1) pageNum.value--
}
const nextPage = () => {
  if (!isLastPage.value) pageNum.value++
}
const handlePageSizeChange = () => {
  pageNum.value = 1
}

watch([pageNum, pageSize], () => {
  getCartList()
})


//////
// 批量删除
const handleBatchDel = async () => {
  if (selectedIds.value.length === 0) return
  if (!confirm(`确定批量删除选中 ${selectedIds.value.length} 条？`)) return
  if (loading.value) return
  
  const delCount = selectedIds.value.length
  loading.value = true
  try {
    const res = await fetch(`/DeleteShopCarall`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(selectedIds.value) // 直接把选中的数组传过去
    })
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    
    if (json.code === 200) {
      selectedIds.value = []
      if (cartList.value.length === delCount && pageNum.value > 1) {
        pageNum.value--
      } else {
        await getCartList()
      }
    } else {
      alert(json.msg || '批量删除失败')
    }
  } catch (err) {
    console.error('批量删除失败', err)
    alert('网络异常，批量删除失败')
  } finally {
    loading.value = false
  }
}

getCartList()
</script>

<style scoped>
<style scoped>
.cart-page {
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
}
.loading-tip {
  text-align: center;
  padding: 12px;
  color: #666;
}
.batch-bar {
  margin: 12px 0;
}
.btn-batch-del {
  padding: 6px 12px;
  background: #c43232;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-batch-del:disabled {
  background: #aaa;
  cursor: not-allowed;
}
.table-wrap {
  margin: 16px 0;
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-height: 120px;
  table-layout: auto;
}
th,
td {
  border: 1px solid #e5e7eb;
  padding: 16px 12px; /* 调大了内边距，让整体不那么拥挤 */
  text-align: center;
  font-size: 14px;
  vertical-align: middle; /* 保证复选框和图片垂直居中 */
}
th {
  background-color: #f2f4f7;
  color: #333;
}
.text-left {
  text-align: left;
}

/* --- 🚀 优化 1：放大复选框 --- */
/* 使用 CSS 属性选择器选中复选框，将大小放大到 20px */
input[type='checkbox'] {
  width: 20px;
  height: 20px;
  cursor: pointer; /* 鼠标移上去变成小手，提示可点击 */
  accent-color: #1890ff; /* 选中时的主题色（蓝色），可根据你的项目调整 */
}

/* --- 🚀 优化 2：放大并美化图片 --- */
.goods-img {
  width: 80px;   /* 从 64px 放大到 80px */
  height: 80px;
  object-fit: cover;
  border-radius: 8px; /* 圆角更大一点显得更柔和 */
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1); /* 加一点微弱的阴影，更有立体感 */
  border: 1px solid #f0f0f0; /* 浅色边框 */
}

.btn-del {
  padding: 6px 12px; /* 稍微加大删除按钮的尺寸 */
  border: none;
  background: #c43232;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}
.empty-tip {
  color: #999;
  padding: 40px 0; /* 暂无数据时给更多的留白 */
}
.pager {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
button:disabled {
  color: #999;
  cursor: not-allowed;
}
</style>
