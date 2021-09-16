<template>
  <div class="user-info-container">
    <template v-for="item in tableData">
      <div :key="item.id" class="user-info-item">
        <div class="user-info-box">
          <div class="user-info-detail-box">
            <div class="user-info-title">
              <span class="title-trim">{{ item.title }}</span>
            </div>
            <div class="user-tab-box">
              <template v-for="(item1, index) in  splitLabel(item.lable)">
                <el-tag :key="index" type="info">{{ item1 }}</el-tag>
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
  </div>
</template>

<script>
import userProfileModel from 'api/sat-user/SubscribeModel'

export default {
  name: 'Information',
  data () {
    return {
      tableData: [],
      msgQuery: {
        current: 1,
        size: 20
      },
      total: 0
    }
  },
  created () {
    this.getData()
  },
  computed: {
    splitLabel () {
      return (str) => {
        if (str) return str.split(' ')
        return ''
      }
    }
  },
  methods: {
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
          this.tableData = records
          this.total = total
        }
      } catch (err) {
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.user-info-container {
  background-color: #FFFFFF;
  padding: 2px 10px;
  overflow-y: scroll;
  height: 100%;

  .user-info-item {
    margin-top: 10px;

    .user-info-box {
      display: flex;

      .user-info-check-box {
        margin-right: 20px;
        margin-top: 10px;
        flex: 1;
        max-width: 20px;

        .el-checkbox__label {
          display: none;
        }
      }

      .user-info-detail-box {
        flex: 5;
        border-bottom: 1px rgb(233, 233, 233) solid;
      }
    }

    .user-tab-box {
      margin: 10px;

      .el-tag {
        font-size: 14px;
        margin-right: 15px;
        height: 28px;
        line-height: 28px;
      }
    }

    .user-info-list-box {
      .user-info-list {
        line-height: 11px;
        white-space: pre-wrap;
        font-size: 13px;
      }

      .user-info-list-time {
        margin: 16px 0;
        color: rgba(0, 0, 0, .25);
      }
    }

    .user-info-title {
      .title-trim {
        display: block;
        font-size: 14px;
        color: #000000;
        font-weight: bold;
      }
    }
  }
}
</style>
