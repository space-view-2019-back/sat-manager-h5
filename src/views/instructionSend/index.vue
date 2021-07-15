<template>
  <div class="instruction-send__main-container">
    <!-- 星座选择头 -->
    <PageHeader class="constellation-container"/>

    <!-- 遥测内容container -->
    <div class="telemetry-container">
      <!--  实时遥测  -->
      <div class="label">
        <p>实时判读遥测速览</p>
      </div>
      <RealTimeData class="real-time-data"/>

      <div class="frame-progress__container">
        <!-- 过境进度 -->
        <div class="sub-container">
          <div class="label">
            <p>过境进度</p>
          </div>
          <TaskProgress class="task-progress"/>
        </div>
        <!-- 实时遥测帧柱状图 -->
        <div class="sub-container">
          <div class="label">
            <p>实时遥测进度及帧质量</p>
          </div>
          <RealTimeFrame class="real-time-frame"/>
        </div>
      </div>
    </div>

    <!-- 指令内容container -->
    <div class="instruction-container">
      <!-- 指令选择框 -->
      <InstructionChose class="instruction-chose" :menu="menu" :permissions="permissions"/>

      <!-- 指令进度队列 -->
      <SendTimeLine class="send-time-line" :menu="menu" :permissions="permissions"/>
    </div>
  </div>
</template>

<script>
import PageHeader from './components/PageHeader'
import TaskProgress from './components/TaskProgress'
import RealTimeData from './components/RealTimeData'
import RealTimeFrame from './components/RealTimeFrame'
import InstructionChose from './components/InstructionChose'
import SendTimeLine from './components/SendTimeline'
import store from 'store/store'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {
    PageHeader,
    TaskProgress,
    RealTimeData,
    RealTimeFrame,
    InstructionChose,
    SendTimeLine
  },
  beforeDestroy () {
    store.commit('instructionSend/SET_QUEUE_STATUS', null)
    store.commit('instructionSend/SET_CURRENT_PLAN', {})
  },
  data () {
    return {}
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send__main-container {
  /* 星座头 */
  .constellation-container {
    height: 5%;
  }

  /* 遥测信息container */
  .telemetry-container {
    display: flex;
    height: 35%;
    width: 100%;

    .label {
      background-color: rgb(248, 248, 248);
      width: 5vw;
      min-width: 60px;

      p {
        color: #515a6e;
        margin-left: 6%;
        margin-top: 8%;
        vertical-align: middle;
        font-size: 13px;
        font-weight: 600;
        text-align: center;
      }
    }

    .real-time-data {
      width: 42vw;
    }

    /* 过境进度及遥测帧质量图container */
    .frame-progress__container {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 42vw;

      .sub-container {
        display: flex;
        flex-direction: row;
        width: 100%;

        /* 过境进度 */
        &:nth-of-type(1) {
          height: 10%;

          .task-progress {
            width: 100%;

            .el-progress {
              width: 200px;
              margin-bottom: 4px;
            }
          }
        }

        /* 遥测帧质量图 */
        &:nth-of-type(2) {
          height: 90%;

          .real-time-frame {
            width: 100%;
          }
        }
      }
    }
  }

  /* 指令发送container */
  .instruction-container {
    display: flex;
    height: 59.5%;
    width: 100%;

    /* 指令选择 */
    .instruction-chose {
      width: 70%;
    }

    /* 指令发送时间轴 */
    .send-time-line {
      width: 30%;
    }
  }
}
</style>
