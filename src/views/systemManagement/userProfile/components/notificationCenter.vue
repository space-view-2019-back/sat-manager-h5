<template>
  <!--  通知中心-->
  <div class="user-profile-notification">
    <div class="notification-title">
      <div class="notification-title-item">
        <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox>
      </div>
      <div class="notification-title-item">
        <el-button :disabled="checkedAll.length < 1">删除</el-button>
      </div>
      <div class="notification-title-item">
        <el-button :disabled="checkedAll.length < 1">标记已读</el-button>
      </div>
      <div class="notification-title-item">
        <el-button>全部已读</el-button>
      </div>
      <div class="notification-title-item">
        <el-button>全部删除</el-button>
      </div>
    </div>
    <div class="user-info-container">
      <el-checkbox-group v-model="checkedAll" @change="handleChecked">
        <template v-for="item in msgItem">
          <div class="user-info-item" :key="item.id">
            <div class="user-info-box">
              <div class="user-info-check-box">
                <el-checkbox :label="item.id"></el-checkbox>
              </div>
              <div class="user-info-detail-box">
                <div class="user-info-title">
                  <span class="title-trim">{{ item.title }}</span>
                </div>
                <div class="user-tab-box">
                  <el-tag type="info">海思二号</el-tag>
                </div>
                <div class="user-info-list-box">
                  <div class="user-info-list" v-html="item.message">站点: 福州站</div>
                  <!--<div class="user-info-list">开始时间: 2020-07-25</div>-->
                  <!--<div class="user-info-list">结束时间: 2020-07-25</div>-->
                  <!--<div class="user-info-list">时长(min): 3.563</div>-->
                  <!--<div class="user-info-list">最高仰角(°): 43.33</div>-->
                  <div class="user-info-list user-info-list-time">
                    {{ item.insertTime }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </el-checkbox-group>
    </div>
    <div class="load-more">
      <el-button v-loading="loading" class="add-person-apply" @click="loadMore">加载更多</el-button>
    </div>
  </div>
</template>

<script>
import ApiModel from 'api/sat-userProfile/userProfileModel'

let api
export default {
  name: 'notificationCenter',
  data () {
    return {
      // 是否全选
      isIndeterminate: false,
      checkAll: false,
      checkedAll: [],
      msgQuery: {
        current: 1,
        size: 10
      },
      msgItem: [],
      total: 0,
      loading: false,
      // item id集合
      checkIds: []
    }
  },
  created () {
    api = new ApiModel()
    this.getData()
  },
  methods: {
    handleChecked (e) {
      let checkedCount = e.length
      this.checkAll = checkedCount === this.checkIds.length
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.checkIds.length
    },
    // 请求数据
    async getData () {
      this.loading = true
      const res = await api.getUserMessage(this.msgQuery)
      const { data, data: { info } } = res
      if (data.status) {
        const { records, total } = info
        console.log(records, total)
        this.msgItem = [...this.msgItem, ...records]
        this.total = total
      }
      if (this.msgItem.length > 0) {
        const arr = []
        this.msgItem.forEach(v => {
          arr.push(v.id)
        })
        this.checkIds = arr
      }
      this.loading = false
    },
    // 加载更多
    loadMore () {
      this.msgQuery.current += 1
      this.checkAll = false
      this.handleCheckAllChange(false)
      this.getData()
    },
    // 全选反选
    handleCheckAllChange (e) {
      this.checkedAll = e ? this.checkIds : []
      this.isIndeterminate = false
    }
  }
}
</script>

<style scoped lang="scss">
.user-profile-notification {
  height: calc(100vh - 130px);
  overflow-y: scroll;
  .load-more {
    margin: 20px 0 50px;
    text-align: center;
    .add-person-apply {
      padding: 10px 100px;
      background-color: white;
      border-style: dashed;
      border-color: #dcdfe6;
      color: #333;
    }
    .add-person-apply:active,.add-person-apply:focus {
      background-color: white;
      border-color: #dcdfe6;
      color: #333;
    }
  }
}

.user-profile-notification::-webkit-scrollbar {
  width: 5px;
  display: block;
  background-color: #f5f5f5;
}

.user-profile-notification::-webkit-scrollbar-thumb {
  border-radius: 10px;
  background-image: -webkit-gradient(
    linear,
    left bottom,
    left top,
    color-stop(0.44, rgb(122, 153, 217)),
    color-stop(0.72, rgb(73, 125, 189)),
    color-stop(0.86, rgb(28, 58, 148))
  );
}
</style>
