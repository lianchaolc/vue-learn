<template>
  <div class="cart-page">
    <h3>购物车管理</h3>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>图片</th>
            <th>商品名称</th>
            <th>单价</th>
            <th>数量</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in cartList" :key="item.shopcar_id">
            <td>
        
<img
  :src="item.shopcarimage !== 'https://picsum.photos/60/60' ? item.shopcarimage : `https://picsum.photos/seed/${item.shopcar_id}/60/60`"
 
/>


            </td>
            <td>{{ item.shopcarname }}</td>
            <td>{{ item.shopcarprice }}</td>
            <td>{{ item.shopcarcounts }}</td>
            <td>
              <button class="btn-del" @click="handleDel(item.shopcar_id)">删除</button>
            </td>
          </tr>
          <tr v-if="cartList.length === 0">
            <td colspan="5" class="empty-tip">购物车暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pager">
      <button @click="pageNum--" :disabled="pageNum <= 1">上一页</button>
      <span>第 {{ pageNum }} 页</span>
      <button @click="pageNum++" :disabled="isLastPage">下一页</button>
      <span>共 {{ total }} 条</span>
      <span style="margin-left: 16px;">每页显示：</span>
  <select v-model.number="pageSize" @change="pageNum = 1">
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

// 是否最后一页，修正判断
const isLastPage = computed(() => {
  return pageNum.value * pageSize.value >= total.value
})

const getCartList = async () => {
  try {
    const res = await fetch(`http://localhost:8088/shop-car?pageNum=${pageNum.value}&pageSize=${pageSize.value}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })
    const json = await res.json()
    if (json.code === 200) {
      cartList.value = json.data.list
      total.value = json.data.total
    }
  } catch (err) {
    console.error('请求失败：', err)
  }
}

const handleDel = async (id) => {
  if (!confirm('确定删除？')) return
  console.log('删除id：', id)
  // TODO: 调用后端删除接口，成功后 getCartList()
}

watch([pageNum, pageSize], () => {
  getCartList()
})
getCartList()
</script>

<style scoped>
.cart-page {
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
}
.table-wrap {
  margin: 16px 0;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  border: 1px solid #e5e7eb;
  padding: 12px;
  text-align: center;
  font-size: 14px;
}
th {
  background-color: #f2f4f7;
  color: #333;
}
.goods-img {
  width: 64px;
  height: 64px;
  object-fit: cover;
}
.btn-del {
  padding: 4px 10px;
  border: none;
  background: #c43232;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}
.empty-tip {
  color: #999;
}
.pager {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
}
button:disabled {
  color: #999;
  cursor: not-allowed;
}
table {
  width: 100%;
  min-height: 120px;
  table-layout: fixed;
}

</style>
