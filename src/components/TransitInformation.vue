<template>
  <div class="transit-information">
    <div class="top-info">
      <div class="serial-num">{{ getSerialNum(transitDetails.serial) }}</div>
      <div class="sat-name">{{ transitDetails.satName }}</div>
      <div class="time">
        <span>{{ getTime(transitDetails.time) }}</span>
        分钟
      </div>
    </div>
    <div class="progress">
      <el-progress
        :text-inside="true"
        :stroke-width="8"
        :percentage="transitDetails.progress"
        :color="getColor(transitDetails.status)"
      ></el-progress>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    transitDetails: {
      type: Object,
      default: () => {
        return {
          serial: 1,
          satName: 'YT-1 02星',
          time: 18,
          progress: 80,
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
      if (serial < 10) {
        return '0' + serial
      } else {
        return serial
      }
    },
    getTime(time) {
      return time
    },
    getColor(status) {
      switch (status) {
        case 0:
          return this.statusColorMap.normal
        case 1:
          return this.statusColorMap.warning
        case 2:
          return this.statusColorMap.error
        default:
          return this.statusColorMap.normal
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.transit-information {
  color: #fff;
  width: 178px;
  height: 52px;
  margin-top: 10px;
  .top-info {
    display: flex;
    justify-content: space-between;
    .serial-num {
      width: 18px;
      height: 18px;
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
    }
    .time {
      font-family: 'zkkh';
      font-style: italic;
      color: #9c9c9c;
      span {
        color: #fff;
        font-size: 24px;
        line-height: 20px;
      }
    }
  }
  .progress {
    margin-top: 4px;
    /deep/.el-progress-bar__innerText {
      font-size: 12px;
      transform: scaleX(0.8) scaleY(0.9) translateY(-2px);
      transform-origin: 0 -100%;
      color: #000;
      font-style: italic;
      font-family: 'zkgdh';
    }
  }
}
</style>
