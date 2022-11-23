<template>
  <div>
    <el-dialog
      class="transit-info__el-dialog"
      :visible.sync="dialogVisible"
      :show-close="false"
      @close="handleClose"
    >
      <!-- dialog-header -->
      <template #title>
        <div class="title">
          <img :src="titlePrefixUrl" alt="" />
          <span>圈次详情</span>
          <div class="bottom-left-line"></div>
          <div class="bottom-right-line"></div>
        </div>
        <div class="border top-left-border"></div>
      </template>
      <!-- dialog-body -->
      <div class="journal">日志</div>
      <div class="journal-content">{{ currentDetails.dutyLog || '无异常' }}</div>
      <div class="errorLog" v-if="currentDetails.dutyLog">分系统异常</div>
      <div class="errorLog-content" v-if="currentDetails.dutyLog">
        <div class="item" v-for="(item, index) in currentDetails.errorLog" :key="index">
          <i class="el-icon-circle-close"></i>
          <span class="type">{{ item.type }}</span>
          <span class="description">{{ item.description }}</span>
        </div>
      </div>
      <div class="alarm">报警</div>
      <div class="alarm-content" :style="checkStyle">
        <el-timeline>
          <el-timeline-item
            placement="top"
            v-for="item in insTimeline"
            :key="item.id"
            :timestamp="item.insertTime ? item.insertTime : '...'"
          >
            <div class="alarm-content-item">
              <p v-html="item.title"></p>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
      <div class="border bottom-right-border"></div>
    </el-dialog>
  </div>
</template>
<script>
import { cloneDeep } from 'lodash'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'

export default {
  data() {
    return {
      dialogVisible: false,
      titlePrefixUrl: require('images/bigScreen/title-prefix.png'),
      insTimeline: [],
      currentDetails: {},
    }
  },
  computed: {
    checkStyle() {
      return {
        '--journal-height': this.currentDetails.dutyLog ? '146px' : '0px',
      }
    },
  },
  methods: {
    /**
     * 显示详情
     */
    async showDialog(row) {
      if (row.betweenMinutes > 0 && !row.actualStartTime) {
        this.$toastUtil.showMessage('未过境卫星无详情信息', 'info', 3000)
        return
      }
      this.dialogVisible = true
      this.currentDetails = cloneDeep(row)
      try {
        const errorLog = Object.values(JSON.parse(row.errorLog))
        this.$set(this.currentDetails, 'errorLog', errorLog)
      } finally {
        const promise = await TelemetryPlanModel.getDingLog(row.id)
        if (promise?.data?.status) {
          this.insTimeline = promise?.data?.info
        }
      }
    },
    /**
     * 关闭对话框
     */
    handleClose() {
      this.currentDetails = {}
      this.insTimeline = []
    },
  },
}
</script>

<style lang="scss">
.transit-info__el-dialog .el-dialog {
  position: relative;
  width: 50%;
  box-sizing: border-box;
  .border {
    position: absolute;
    width: 14px;
    height: 14px;
  }
  .el-dialog__header {
    position: relative;
    background-color: #000;
    padding-top: 10px;
    .title {
      position: relative;
      display: flex;
      align-items: center;
      height: 30px;
      width: 20%;
      padding-bottom: 6px;
      border-bottom: 1px solid #4d4e4e;
      img {
        width: 20px;
        height: 20px;
      }
      span {
        display: inline-block;
        position: relative;
        top: 1px;
        color: #fff;
        font-size: 16px;
        margin-left: 8px;
      }
      .bottom-left-line {
        position: absolute;
        left: 0;
        bottom: -1px;
        width: 30px;
        height: 3px;
        background-color: #fff;
      }
      .bottom-right-line {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 12px;
        height: 3px;
        background-color: #18fefe;
      }
    }
    .top-left-border {
      top: -17px;
      left: -17px;
      border-top: 7px solid #06f7a1;
      border-left: 7px solid #06f7a1;
    }
  }

  .el-dialog__body {
    position: relative;
    background-color: #000;
    height: 65vh;
    padding: 10px 15px;
    color: #fff;
    .bottom-right-border {
      border-bottom: 7px solid #06f7a1;
      border-right: 7px solid #06f7a1;
      bottom: -17px;
      right: -17px;
    }
    .journal,
    .alarm,
    .errorLog {
      font-family: '微软雅黑';
      height: 32px;
      line-height: 32px;
      font-size: 16px;
      padding-left: 32px;
      background-color: rgba($color: #464646, $alpha: 0.35);
    }
    .journal-content {
      height: 34px;
      padding: 5px 32px;
      margin: 6px 0;
      overflow: auto;
      background-color: #010e0e;
    }
    .errorLog-content {
      height: 98px;
      margin: 6px 0;
      overflow: auto;
      font-family: '微软雅黑';
      .item {
        display: flex;
        align-items: center;
        padding: 0 30px;
        height: 44px;
        margin-bottom: 3px;
        background-color: #010e0e;
        font-size: 16px;
        .el-icon-circle-close {
          color: #ff2727;
          margin-right: 7px;
        }
        .type {
          color: #fff;
          font-weight: bolder;
          letter-spacing: 1px;
        }
        .description {
          margin-left: 12px;
          color: #fff;
        }
      }
    }
    .alarm-content {
      height: calc(65vh - 170px - var(--journal-height));
      padding: 20px 32px;
      margin: 6px 0;
      overflow: auto;
      background-color: #010e0e;
      &::-webkit-scrollbar {
        display: block !important;
        width: 5px;
        height: 5px;
      }
      &::-webkit-scrollbar-track {
        border-radius: 2px;
      }
      /* 纵向滚动条 */
      &::-webkit-scrollbar-thumb:vertical {
        border-radius: 5px 0 0 5px;
        background-color: #6cc3c5;
      }
      &::-webkit-scrollbar-thumb:hover {
        background: #8bf1f3;
      }
      &::-webkit-scrollbar-corner {
        background: #18fefe;
      }

      .alarm-content-item {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: #fff;
        .icon {
          font-size: 16px;
          vertical-align: 0;
          margin: 0;
          width: 16px;
          height: 16px;
        }
      }

      .el-timeline {
        .el-timeline-item__timestamp {
          color: #fff;
        }
        .el-timeline-item__node {
          width: 16px !important;
          height: 16px !important;
          left: -3px;
          top: -8px;
          background: url('~@/assets/images/bigScreen/time-node-green.png') no-repeat 0;
          background-size: 100% 100%;
        }
        .el-timeline-item__tail {
          border: 1px solid #18fefe;
        }
      }
    }
  }
}
</style>
