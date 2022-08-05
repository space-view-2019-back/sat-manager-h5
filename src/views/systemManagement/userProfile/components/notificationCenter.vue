<template>
  <!--  通知中心-->
  <div class="user-profile-notification">
    <div class="notification-title">
      <div class="notification-title-item">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">全选</el-checkbox>
      </div>
      <div class="notification-title-item">
        <el-button :disabled="checkedAll.length < 1" @click="delMsgFun">删除</el-button>
      </div>
      <div class="notification-title-item">
        <el-button :disabled="checkedAll.length < 1" @click="readMsgFun">标记已读</el-button>
      </div>
      <div class="notification-title-item">
        <el-button @click="allReadFun">全部已读</el-button>
      </div>
      <div class="notification-title-item">
        <el-button @click="allDelFun">全部删除</el-button>
      </div>
    </div>
    <div class="user-info-container">
      <el-checkbox-group v-model="checkedAll" @change="handleChecked">
        <template v-for="item in msgItem">
          <div :key="item.id" class="user-info-item">
            <div class="user-info-box">
              <div class="user-info-check-box">
                <el-checkbox :label="item.id"></el-checkbox>
              </div>
              <div class="user-info-detail-box">
                <div class="user-info-title">
                  <span class="title-trim">{{ item.title }}</span>
                </div>
                <div class="user-tab-box">
                  <template v-for="(item1, index) in  splitLabel(item.lable)">
                    <el-tag type="info" :key="index">{{ item1 }}</el-tag>
                  </template>
                </div>
                <div class="user-info-list-box">
                  <div class="user-info-list" v-html="item.message">站点: 福州站</div>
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
      <el-button v-loading="loading" :disabled="isOver" class="add-person-apply" @click="loadMore">
        <span v-if="isSuccess">{{ isOver ? '加载完毕' : '加载更多' }}</span>
        <span v-else>请求失败</span>
      </el-button>
    </div>
  </div>
</template>

<script>
import userProfileModel from 'api/sat-basic/SubscribeModel'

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
      loading: false, // item id集合
      checkIds: [],
      isOver: false,
      isSuccess: true
    }
  },
  created () {
    this.getData()
  },
  methods: {
    handleChecked (e) {
      let checkedCount = e.length
      this.checkAll = checkedCount === this.checkIds.length
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.checkIds.length
    }, // 请求数据
    async getData () {
      this.loading = true
      try {
        const res = await userProfileModel.getUserMessage(this.msgQuery)
        const {
          data,
          data: { info }
        } = res
        if (data.status) {
          const {
            records = [],
            total = 0
          } = info
          this.msgItem = [...this.msgItem, ...records]
          this.total = total
          if (total === 0 || this.msgItem.length >= total) {
            this.isOver = true
          }
        }
        if (this.msgItem.length > 0) {
          const arr = []
          this.msgItem.forEach(v => {
            arr.push(v.id)
          })
          this.checkIds = arr
        }
      } catch (err) {
        this.isSuccess = false
        this.isOver = true
      }
      this.loading = false
    }, // 加载更多
    loadMore () {
      this.msgQuery.current += 1
      this.checkAll = false
      this.handleCheckAllChange(false)
      this.getData()
    }, // 全选反选
    handleCheckAllChange (e) {
      this.checkedAll = e ? this.checkIds : []
      this.isIndeterminate = false
    }, // 删除选中消息
    delMsgFun () {
      // const res =
      this.$confirm('是否删除消息?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        let str = ''
        this.checkedAll.forEach(v => {
          str += v + ','
        })
        const messageIds = str.slice(0, str.length - 1)
        const res = await userProfileModel.deleteUserMessage(messageIds)
        const { data } = res
        if (data.status) {
          await this.commonFun()
        }
      }).catch(() => {
      })
    }, // 标记选中消息已读
    async readMsgFun () {
      let str = ''
      this.checkedAll.forEach(v => {
        str += v + ','
      })
      const messageIds = str.slice(0, str.length - 1)
      const res = await userProfileModel.setMessageRead(messageIds)
      const { data } = res
      if (data.status) {
        await this.commonFun()
      }
    },
    async commonFun () {
      this.$message.success('成功')
      this.msgItem = []
      this.checkedAll = []
      this.isIndeterminate = false
      await this.getData()
    }, // 全部已读
    async allReadFun () {
      const res = await userProfileModel.allMessageRead()
      const { data } = res
      if (data.status) {
        this.$message.success('操作成功')
      }
    }, // 全部删除
    async allDelFun () {
      this.$confirm('是否全部删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const res = await userProfileModel.deleteAllMessage()
        const { data } = res
        if (data.status) {
          this.$message.success('操作成功')
        }
      }).catch(() => {
      })
    }, // 分割返回的label
    splitLabel (str) {
      if (str) return str.split(' ')
      return ''
    }
  }
}
</script>

<style lang="scss" scoped>
.user-profile-notification {
  height: calc(100vh - 130px);
  overflow-y: scroll;
  .notification-title {
    display: flex;
    align-items: center;
    .notification-title-item {
      margin: 0 10px;
    }
  }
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

    .add-person-apply:active, .add-person-apply:focus {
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
