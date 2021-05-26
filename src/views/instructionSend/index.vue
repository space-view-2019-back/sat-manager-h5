<template>
  <div>
    <!-- 星座卫星选择头 -->
    <ConstellationHeader/>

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
      <InstructionChose class="instruction-send__instruction-chose"/>

      <!-- 指令进度队列 -->
      <SendTimeLine class="instruction-send__send-time-line"/>
    </div>
  </div>
</template>

<script>
import ConstellationHeader from 'components/ConstellationHeader'
import RealTimeData from './components/RealTimeData'
import RealTimeFrame from './components/RealTimeFrame'
import InstructionChose from './components/InstructionChose'
import SendTimeLine from './components/SendTimeline'
import store from 'store/store'

export default {
  components: {
    ConstellationHeader,
    RealTimeData,
    RealTimeFrame,
    InstructionChose,
    SendTimeLine
  },
  data () {
    return {}
  },
  methods: {
    onSatelliteChange (satellite) {
      store.commit('instructionSend/SET_SATELLITE', satellite)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send {
  &__telemetry-container {
    display: flex;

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
        height: 25vh;
      }

      &__real-time-frame {
        width: 42vw;
        height: 25vh;
      }
    }
  }

  &__instruction-container {
    display: flex;

    .instruction-send {
      /* 指令选择 */
      &__instruction-chose {
        height: 57vh;
        width: 70vw;
      }

      /* 指令发送时间轴 */
      &__send-time-line {
        height: 57vh;
        width: 30vw;
      }
    }
  }
}
</style>
