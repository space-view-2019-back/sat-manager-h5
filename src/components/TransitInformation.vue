<template>
  <div class="transit-information">
    <div class="top-info">
      <div class="serial-num">{{ getSerialNum(serial) }}</div>
      <div class="sat-name" :style="{ color: transitDetails.hasError ? '#FF8D1A' : '' }">
        {{ transitDetails.satellite.cnName }}
      </div>
      <div class="time">
        <span v-html="getTimeDesc(transitDetails)"></span>
      </div>
    </div>
    <div class="progress">
      <el-progress
        :text-inside="true"
        :stroke-width="10"
        :percentage="getPercentage(transitDetails)"
        :color="getColor(transitDetails)"
        :class="getClass(transitDetails)"
      ></el-progress>
    </div>
  </div>
</template>

<script>
import moment from 'moment'

export default {
  props: {
    serial: {
      type: Number,
      default: 0,
    },
    transitDetails: {
      type: Object,
      default: () => {
        return {
          satName: '',
          time: 0,
          progress: 0,
          status: 0,
        }
      },
    },
  },
  data() {
    return {
      statusColorMap: {
        normal: '#18fef0',
        warning: 'ffc300',
        error: '#ffffff',
      },
    }
  },
  methods: {
    getSerialNum(serial) {
      if (serial < 9) {
        return `0${serial + 1}`
      } else {
        return serial + 1
      }
    },
    /**
     * 获取已过境/未过境时间
     */
    getTimeDesc(transitDetails) {
      if (transitDetails.betweenMinutes < 0) {
        return `超时未过境`
      }
      if (transitDetails.actualEndTime) {
        /* 已过境 */
        return `已过境<span class="transit-type">${transitDetails.betweenMinutes}</span>分钟`
      } else if (transitDetails.actualStartTime) {
        return '正在过境'
      } else {
        return `距离过境<span class="transit-type">${transitDetails.betweenMinutes}</span>分钟`
      }
    },
    /**
     * 获取百分比
     */
    getPercentage(transitDetails) {
      if (transitDetails.betweenMinutes < 0) {
        return 0
      }
      if (transitDetails.actualEndTime) {
        return 100
      } else if (transitDetails.actualStartTime) {
        const actualStartTimeStamp = moment(transitDetails.actualStartTime)
        const actualTimeDiff = moment().diff(actualStartTimeStamp, 'seconds')
        const scheduledStartTimeStamp = moment(transitDetails.scheduledStartTime)
        const scheduledEndTimeStamp = moment(transitDetails.scheduledEndTime)
        const scheduleTimeDiff = scheduledEndTimeStamp.diff(
          scheduledStartTimeStamp,
          'seconds'
        )
        const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
        if (percentage > 100) {
          return 100
        } else if (percentage > 0) {
          return percentage
        } else {
          return 0
        }
      } else {
        return 0
      }
    },
    getColor(transitDetails) {
      if (transitDetails.actualEndTime) {
        return '#18fef0'
      } else {
        return '#ffffff'
      }
    },
    getClass(transitDetails) {
      if (transitDetails.betweenMinutes < 0) {
        return 'overtime-transit'
      }
      if (!transitDetails.actualEndTime && transitDetails.actualStartTime) {
        return 'transiting'
      } else if (!transitDetails.actualEndTime && !transitDetails.actualStartTime) {
        return 'no-transit'
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.transit-information {
  color: #fff;
  width: 190px;
  height: 48px;
  margin-top: 10px;
  .top-info {
    display: flex;
    justify-content: space-between;
    position: relative;
    height: 30px;
    .serial-num {
      height: 18px;
      padding: 0 1px;
      font-size: 14px;
      text-align: center;
      line-height: 18px;
      border: 1px solid #fff;
    }
    .sat-name {
      flex: 1;
      color: #9c9c9c;
      margin-left: 10px;
      font-size: 14px;
      line-height: 18px;
    }
    .time {
      position: absolute;
      top: 12px;
      right: 0;
      font-family: '站酷酷黑';
      font-style: italic;
      color: #9c9c9c;
      letter-spacing: 1px;
      span {
        display: inline-block;
        font-size: 12px;
        transform: scaleY(1.4);
        ::v-deep .transit-type {
          display: inline-block;
          transform: scaleY(1.3);
          color: #fff;
          font-size: 16px !important;
          margin: 0 2px;
        }
      }
    }
  }
  .progress {
    margin-top: 4px;
    .no-transit,
    .overtime-transit {
      ::v-deep .el-progress-bar__innerText {
        font-size: 12px;
        // line-height: 12px;
        // transform: scaleX(0.8) scaleY(0.85) translateY(-2px);
        // transform-origin: 0 -100%;
        transform: translateY(-4px) scale(0.85);
        color: #fff;
        font-style: italic;
        font-family: '站酷高端黑';
      }
    }
    ::v-deep .el-progress-bar__innerText {
      font-size: 12px;
      // line-height: 12px;
      // transform: scaleX(0.8) scaleY(0.85) translateY(-2px);
      // transform-origin: 0 -100%;
      transform: translateY(-30%);
      color: #000;
      font-style: italic;
      font-family: '站酷高端黑';
    }
    ::v-deep .el-progress-bar__outer {
      background-color: #333639;
    }
  }
}
</style>
