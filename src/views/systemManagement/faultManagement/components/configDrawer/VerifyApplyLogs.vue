<template>
  <div>
    <el-timeline v-loading="loading">
      <el-timeline-item v-for="(item, index) in logList" :key="index">
        <template #dot>
          <div class="avatar">
            <div class="avatar-img">{{ item.user.slice(0, 1) }}</div>
            <img class="status-icon" :src="getSrc(item.applyStatus)" alt="" />
          </div>
        </template>
        <div>
          <div class="title">
            <span>{{ item.title }}</span>
            <div class="time">{{ item.createTime }}</div>
          </div>
          <div class="content">
            <div class="userinfo">
              <el-tag size="small">{{ item.user }}</el-tag>
              <div class="applyStatusDesc">{{ item.applyStatusDesc }}</div>
              <div class="transmitUser" v-if="item.transmitUser">
                转交给{{ item.transmitUser }}
              </div>
            </div>
          </div>
          <div class="description" v-if="item.description">
            描述：{{ item.description }}
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import WatchRuleModel from 'api/sat-basic/WatchRuleModel'

export default {
  props: {
    // logList: {
    //   type: Array,
    //   default: () => [],
    // },
  },
  data() {
    return {
      infoActiveUrl: require('images/icon/info_active.png'),
      conditionUrl: require('images/icon/condition.png'),

      successUrl: require('images/icon/success.png'),
      errorUrl: require('images/icon/error.png'),
      loading: false,
      logList: [],
    }
  },
  computed: {
    ...mapState({
      userIdNicknameMaps: (state) => state.faultManagement.userIdNicknameMaps,
    }),
  },
  mounted() {
    this.getLogList()
  },
  methods: {
    async getLogList() {
      this.loading = true
      const flowMainData = this.$store.state.faultManagement.flowMainData
      const { versionId } = Object.values(flowMainData)[0]
      const promise = await WatchRuleModel.queryApplyLog(versionId)
      this.loading = false
      if (promise.data.status) {
        this.logList = this.processLog(promise.data.info)
      }
    },
    // 处理日志数据
    processLog(logList) {
      return logList.map((item) => {
        const {
          id,
          operateType,
          createTime,
          createUserId,
          applyStatus,
          transmitUserId,
          description,
        } = item
        const user = this.userIdNicknameMaps[createUserId]
        const transmitUser = this.userIdNicknameMaps[transmitUserId]
        const title = this.getOperateType(operateType)
        const applyStatusDesc = this.getApplyStatus(applyStatus)
        return {
          id,
          title,
          createTime,
          user,
          applyStatusDesc,
          transmitUser,
          description,
          applyStatus,
          success: true,
        }
      })
    },
    /**
     * 获取状态图标
     */
    getSrc(applyStatus) {
      if ([2, 4].includes(applyStatus)) return this.errorUrl
      return this.successUrl
    },
    /**
     * 获取操作状态
     */
    getOperateType(operateType) {
      switch (operateType) {
        case 1:
          return '添加'
        case 2:
          return '修改'
        case 3:
          return '删除'
        case 4:
          return '禁用'
        case 5:
          return '启用'
        case 6:
          return '撤销'
        case 7:
          return '审批转交'
        case 8:
          return '校验'
        case 9:
          return '审核'
        default:
          return '未知操作'
      }
    },
    getApplyStatus(applyStatus) {
      switch (applyStatus) {
        case -1:
          return '待提交'
        case 1:
          return '校对中'
        case 2:
          return '校对失败'
        case 3:
          return '审核中'
        case 4:
          return '审核失败'
        case 5:
          return '审核通过'
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-timeline-item {
  padding: 4px 10px;
  border: 1px solid transparent;
  &:hover {
    background-color: #f5f7fa;
  }
  .avatar {
    position: relative;
    width: 40px;
    height: 40px;

    .avatar-img {
      width: 40px;
      height: 40px;
      line-height: 40px;
      color: #fff;
      font-size: 18px;
      text-align: center;
      border-radius: 10px;
      background-color: #409eff;
      overflow: hidden;
    }
    .status-icon {
      background-color: #fff;
      border-radius: 50%;
      width: 14px;
      height: 14px;
      position: absolute;
      right: -6px;
      bottom: -2px;
    }
  }
  .el-timeline-item__tail {
    top: 48px;
    left: 30px;
    height: calc(100% - 46px);
  }
  .title {
    position: relative;
    margin-left: 12px;
    .time {
      position: absolute;
      right: 10px;
      top: 0;
      color: #8c8c8c;
    }
  }
}

::v-deep .el-timeline-item__wrapper {
  padding-left: 42px;
}
.label {
  color: #898989;
  margin-right: 36px;
}
.content {
  margin-left: 12px;
  color: #000;
  .userinfo {
    display: flex;
    align-items: center;
    .el-tag {
      margin-right: 12px;
    }
    .applyStatusDesc,
    .transmitUser {
      margin-right: 12px;
    }
  }
}
.description {
  color: #666;
  margin-left: 12px;
  line-height: 1.5; /* 设置较小的行高值 */
  word-wrap: break-word; /* 允许长单词或URL换行 */
}
.operate-item {
  margin-top: 12px;
  display: flex;
}
</style>
