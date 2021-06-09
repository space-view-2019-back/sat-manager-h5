<template>
  <div>
    <!-- 星座选择头 -->
    <PageHeader class="instruction-send__constellation-container"/>

    <!-- 遥测内容container -->
    <div class="instruction-send__telemetry-container">
      <!--  实时遥测  -->
      <div class="instruction-send__label">
        <p>实时判读遥测速览</p>
      </div>
      <RealTimeData class="instruction-send__real-time-data"/>

      <!-- 实时遥测帧柱状图 -->
      <div class="instruction-send__label">
        <p>实时遥测进度及帧质量</p>
      </div>
      <RealTimeFrame class="instruction-send__real-time-frame"/>
    </div>

    <!-- 指令内容container -->
    <div class="instruction-send__instruction-container">
      <!-- 指令选择框 -->
      <InstructionChose class="instruction-send__instruction-chose"
                        :menu="menu" :permissions="permissions"/>

      <!-- 指令进度队列 -->
      <SendTimeLine class="instruction-send__send-time-line"
                    :menu="menu" :permissions="permissions"/>
    </div>
  </div>
</template>

<script>
import PageHeader from './components/PageHeader'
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
    RealTimeData,
    RealTimeFrame,
    InstructionChose,
    SendTimeLine
  },
  beforeDestroy () {
    store.commit('instructionSend/SET_QUEUE_STATUS', null)
    store.commit('instructionSend/SET_TELEMETRY_PLAN_ID', null)
  },
  data () {
    return {}
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send {
  &__constellation-container {
    height: 5%;
  }

  &__telemetry-container {
    display: flex;
    height: 35%;

    .instruction-send {
      &__label {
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

      &__real-time-data {
        width: 42vw;
      }

      &__real-time-frame {
        width: 42vw;
      }
    }
  }

  &__instruction-container {
    display: flex;
    height: 59.5%;

    .instruction-send {
      /* 指令选择 */
      &__instruction-chose {
        width: 70vw;
      }

      /* 指令发送时间轴 */
      &__send-time-line {
        width: 30vw;
      }
    }
  }
}
</style>
