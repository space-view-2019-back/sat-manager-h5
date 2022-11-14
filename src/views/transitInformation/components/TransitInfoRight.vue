<template>
  <div class="transit-info-right">
    <div class="transmission-status">
      <div class="status">
        <div class="status-left">
          <img :src="titlePrefixUrl" alt="" />
          <img :src="redCircleUrl" class="red-circle" alt="" />
          <span>传输状态</span>
          <img :src="greenCircleUrl" class="green-circle" alt="" />
          <span>连接状态</span>
          <img :src="greenCircleUrl" class="green-circle" alt="" />
          <span>屏蔽/放行</span>
        </div>
        <div class="status-right">
          <img :src="redCircleUrl" class="red-circle" alt="" />
          <span>上行锁定</span>
        </div>
        <div class="bottom-left-line"></div>
        <div class="bottom-right-line"></div>
      </div>
      <!-- 实时遥测帧柱状图 -->
      <div class="chart">
        <RealTimeFrame class="real-time-frame" />
      </div>
    </div>
    <div class="instruction-queue-container">
      <div class="instruction-queue-title">
        <img :src="titlePrefixUrl" alt="" />
        <span>指令队列进度</span>
        <div class="bottom-left-line"></div>
        <div class="bottom-right-line"></div>
      </div>
      <div class="instruction-queue">
        <instruction-queue />
      </div>
    </div>
  </div>
</template>

<script>
import RealTimeFrame from './RealTimeFrame.vue'
import InstructionQueue from './InstructionQueue.vue'
export default {
  components: { RealTimeFrame, InstructionQueue },
  data() {
    return {
      titlePrefixUrl: require('images/bigScreen/title-prefix.png'),
      redCircleUrl: require('images/bigScreen/red-circle.png'),
      greenCircleUrl: require('images/bigScreen/green-circle.png'),
    }
  },
  async created() {},
  methods: {},
}
</script>

<style lang="scss" scoped>
.transit-info-right {
  width: 100%;
  height: 100%;
  .transmission-status {
    height: 296px;
    border: 1px solid #4d4e4e;
    border-radius: 12px;
    .status {
      position: relative;
      display: flex;
      justify-content: space-between;
      width: calc(100% - 20px) !important;
      transform: translateX(10px);
      margin-top: 10px;
      height: 54px;
      border-bottom: 1px solid #4d4e4e;
      .status-left,
      .status-right {
        display: flex;
        align-items: center;
        img {
          width: 20px;
          height: 20px;
        }
        .red-circle {
          width: 16px;
          height: 16px;
          margin-left: 8px;
        }
        .green-circle {
          width: 16px;
          height: 16px;
          margin-left: 16px;
        }
        span {
          color: #fff;
          margin-left: 6px;
          font-size: 18px;
        }
      }
      .status-right {
        margin-right: 10px;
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
    .chart {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: calc(100% - 65px);
      .real-time-frame {
        height: 96%;
        width: 96%;
      }
    }
  }
  .instruction-queue-container {
    margin-top: 10px;
    padding: 0 10px 20px;
    height: calc(100% - 292px - 30px);
    border: 1px solid #4d4e4e;
    border-radius: 12px;
    overflow: auto;
    .instruction-queue-title {
      position: relative;
      display: flex;
      align-items: center;
      margin-top: 10px;
      height: 54px;
      border-bottom: 1px solid #4d4e4e;
      img {
        width: 20px;
        height: 20px;
      }
      span {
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
    .instruction-queue {
      margin-top: 20px;
      padding: 10px 20px;
      height: calc(100% - 65px - 40px);
      overflow: auto;
      /deep/.active-node {
        .el-timeline-item__node {
          width: 16px !important;
          height: 16px !important;
          left: -3px;
          top: -8px;
          background: url('~@/assets/images/bigScreen/time-node-green.png') no-repeat 0;
          background-size: 100% 100%;
        }
      }
      /deep/.active-line {
        .el-timeline-item__tail {
          border: 1px solid #18fefe;
        }
      }
      /deep/.no-active-line {
        .el-timeline-item__tail {
          border: 1px dashed #fff;
        }
      }
    }
  }
}
</style>
