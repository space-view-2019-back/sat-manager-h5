<template>
  <div>
    <div class="left-container" :class="{ 'hidden-left': !isShowKeyInformations }">
      <!-- 卫星统计 -->
      <sat-statistic :totalInfo="totalInfo" />
      <!-- 关键信息 -->
      <title-box iconUrl="key" titleCn="关键信息" titleEn="Key Messages" />
      <!-- 状态总览 -->
      <status-overview :overview="overview" />
      <!-- 卫星信息 -->
      <key-information
        class="key-information"
        :currentSatelliteId="currentSatelliteId"
        :keyInformations="getKeyInformations"
        :satelliteOptions="satelliteOptions"
        @changeSatelliteId="changeSatelliteId"
        @mouseover.native="isAutoFocus = false"
        @mouseout.native="isAutoFocus = true"
        @curveQuery="curveQuery"
      />
      <!-- 报警信息图表 -->
      <alarm-chart />
    </div>
    <web-socket ref="webSocket" :pageName="'[大屏展示]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import RectangleButton from 'components/RectangleButton.vue'
import MessageBox from './MessageBox.vue'
import SatStatistic from './SatStatistic.vue'
import TitleBox from './TitleBox.vue'
import StatusOverview from './StatusOverview.vue'
import KeyInformation from './KeyInformation.vue'
import AlarmChart from './AlarmChart.vue'

import WebSocket from 'components/WebSocket'
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import UserModel from 'api/sat-basic/UserModel'
import SubscribeModel from 'api/sat-basic/SubscribeModel'
import authUtil from '@/utils/authUtil'

import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep, orderBy } from 'lodash'

export default {
  components: {
    RectangleButton,
    MessageBox,
    SatStatistic,
    TitleBox,
    WebSocket,
    StatusOverview,
    KeyInformation,
    AlarmChart,
  },
  data() {
    return {
      totalInfo: {
        runCount: 0,
        runTime: '0',
        runTime0: '-',
        runTime1: '-',
        satelliteList: [],
        totalCount: 0,
        totalTime: '0',
        totalTime0: '-',
        totalTime1: '-',
      },
      isExit: false, // 是否退出组件
      overview: [
        {
          title: '正常',
          key: 'normalCount',
          value: 36,
        },
        {
          title: '警告',
          key: 'warningCount',
          value: 0,
        },
        {
          title: '异常',
          key: 'exceptionCount',
          value: 0,
        },
        {
          title: '故障',
          key: 'errorCount',
          value: 0,
        },
      ],
      currentSatelliteId: '',
      isAutoFocus: true,
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.monitorCenter.satellite,
      isShowKeyInformations: (state) => state.monitorCenter.isShowKeyInformations,
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
      insQueueList: (state) => state.monitorCenter.insQueueList,
      alarmList: (state) => state.monitorCenter.alarmList,
      satelliteOptions: (state) => state.monitorCenter.satelliteOptions,
    }),
    getKeyInformations() {
      const keyInformations = orderBy(
        [...this.insQueueList, ...this.alarmList],
        'insertTime',
        'asc'
      )
      if (this.satellite?.label) {
        return keyInformations.filter((e) => e.title?.includes(this.satellite.label))
      } else {
        return keyInformations
      }
    },
  },
  watch: {
    satellite() {
      this.scrollBottom()
    },
    showTransitInformation(visible) {
      visible && this.getUserMessage(4) // 报警
    },
  },
  methods: {
    /**
     * 曲线查询
     */
    async curveQuery(item) {
      if (item.msgType === 1) return
      console.log(item)
      this.$EventBus.$emit('openAlarmChart', item)
    },
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen() {
      this.subscribeMsgWSData()
    },
    /* webSocket发生重连 */
    reconnectSocket() {
      this.subscribeMsgWSData()
    },
    /**
     * 订阅当前消息WebSocket数据
     */
    subscribeMsgWSData() {
      /* 通知后端页面订阅卫星 */
      let token = authUtil.getToken()
      let connectKey = {
        params: token,
        type: 'user',
      }
      this.$refs.webSocket.sendMessage(JSON.stringify(connectKey))
    },
    /**
     * 数据接收
     */
    async onWSMessage(data) {
      if (!data) {
        return
      }
      /* 通知websocket停止该消息再推送 */
      await this.pauseMessagePush(data)
      /* 追加消息到数据中 */
      this.appendDataToKeyInformations(data)
      this.scrollBottom()
    },
    /**
     * 暂停消息推送
     */
    async pauseMessagePush(data) {
      if (Array.isArray(data) && data.length) {
        const messageIds = data
          .map((e) => {
            return e.id
          })
          .join(',')
        await SubscribeModel.setMessageReadByHome(messageIds)
      } else {
        await SubscribeModel.setMessageReadByHome(data.id)
      }
    },
    /**
     * 追加数据到KeyInformations中
     * msgType消息类型: 1-出入境提醒, 4-异常报警
     */
    appendDataToKeyInformations(data) {
      const insQueueList = cloneDeep(this.insQueueList)
      const alarmList = cloneDeep(this.alarmList)
      if (Array.isArray(data)) {
        data.forEach((e) => {
          if (e.msgType === 1) {
            insQueueList.push(e)
          } else if (e.msgType === 4) {
            alarmList.push(e)
          }
        })
      } else if (data.msgType === 1) {
        insQueueList.push(data)
      } else if (data.msgType === 4) {
        alarmList.push(data)
      }
      this.$store.commit('monitorCenter/SET_INS_QUEUE_LIST', insQueueList)
      this.$store.commit('monitorCenter/SET_ALARM_LIST', alarmList)
    },
    /**
     * 获取卫星汇总信息
     */
    async getTotalInfo() {
      while (!this.isExit) {
        const promise = await SatelliteModel.totalInfo()
        if (promise?.data?.status) {
          this.totalInfo = promise.data.info
          let [runTime0, runTime1] = this.conversionMinute(Number(this.totalInfo.runTime))
          let [totalTime0, totalTime1] = this.conversionMinute(
            Number(this.totalInfo.totalTime)
          )
          this.totalInfo.runTime0 = runTime0
          this.totalInfo.runTime1 = runTime1
          this.totalInfo.totalTime0 = totalTime0
          this.totalInfo.totalTime1 = totalTime1
        }
        await this.$threadUtil.sleep(1000 * 60 * 1)
      }
    },
    /**
     * 分钟 转成 x年x天 x小时x分
     * @param { Number } minutes
     */
    conversionMinute(minutes) {
      const years = Math.floor(minutes / 60 / 24 / 365)
      const days = Math.floor((minutes - years * 60 * 24 * 365) / 60 / 24)
      const hours = Math.floor((minutes - years * 60 * 24 * 365 - days * 60 * 24) / 60)
      const mins = minutes - years * 60 * 24 * 365 - days * 60 * 24 - hours * 60
      return [`${years}年${days}天`, `${hours}小时${mins}分`]
    },
    /**
     * 获取用户消息
     */
    async getUserMessage(msgType) {
      let promise = await UserModel.getUserMessage(msgType)
      if (promise?.data?.status) {
        const keyInformations = promise.data.info.filter((e) => {
          // 异常信息过滤掉message包含NH001-NH004的项
          if (!/NH001|NH002|NH003|NH004/.test(e.message)) {
            return true
          }
        })
        if (msgType === 1) {
          this.$store.commit('monitorCenter/SET_INS_QUEUE_LIST', keyInformations)
        } else if (msgType === 4) {
          this.$store.commit('monitorCenter/SET_ALARM_LIST', keyInformations)
        }
      }
    },
    async getParamTotal() {
      while (!this.isExit) {
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(1000 * 12)
          continue
        }
        const promise = await SatelliteModel.getParamTotal()
        if (promise?.data?.status) {
          // this.overview.forEach((e) => {
          //   e.value = promise.data.info[e.key]
          // })
        }
        await this.$threadUtil.sleep(1000 * 12)
      }
    },
    changeSatelliteId(id) {
      this.currentSatelliteId = id
      this.updateVuexSatellite()
    },
    /**
     * 滚动到底部
     */
    scrollBottom() {
      this.$nextTick(() => {
        const target = document.querySelector('.key-information .last-one')
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    },
    async startAutoFocusOnBottom() {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(1000 * 5)
          continue
        }
        if (this.isAutoFocus) {
          this.scrollBottom()
        }
        await this.$threadUtil.sleep(1000 * 5)
      }
    },
    satelliteSelectChange(options) {
      store.commit('monitorCenter/SET_SATELLITE_OPTIONS', options)
      this.updateVuexSatellite()
    },
    updateVuexSatellite() {
      const satellite = this.satelliteOptions.find(
        (e) => e.value === this.currentSatelliteId
      )
      this.currentSatelliteId = satellite?.value || ''
      store.commit('monitorCenter/SET_SATELLITE', satellite)
    },
  },
  async created() {
    /* 获取卫星汇总信息 */
    this.getTotalInfo()
    /* 获取用户消息 */
    await this.getUserMessage(1) // 指令队列
    await this.getUserMessage(4) // 指令队列
    /* 获取参数统计信息 */
    this.getParamTotal()
  },
  mounted() {
    this.$EventBus.$on('satelliteSelectChange', this.satelliteSelectChange)
    setTimeout(() => {
      this.startAutoFocusOnBottom()
    }, 5000)
  },
  beforeDestroy() {
    this.isExit = true
    this.$EventBus.$off('satelliteSelectChange')
  },
}
</script>

<style lang="scss" scoped>
.left-container {
  position: fixed;
  left: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(360px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px - 16 * 2px);
  border-radius: 12px;
  z-index: 8;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  font-family: 'Open Sans';
  transition: left 0.3s;
  .key-information {
    width: 100%;
    height: calc(100% - 226px - 43px - 76px);
  }
}
.hidden-left {
  left: -400px;
  transition: left 0.3s;
}
</style>
