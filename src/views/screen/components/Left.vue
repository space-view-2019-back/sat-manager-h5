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
        :keyInformations="keyInformations"
        :satelliteOptions="satelliteOptions"
        @changeSatelliteId="changeSatelliteId"
        @mouseover.native="isAutoFocus = false"
        @mouseout.native="isAutoFocus = true"
        @curveQuery="curveQuery"
      />
      <!-- 报警信息图表 -->
      <alarm-chart />
    </div>
    <!-- <web-socket ref="webSocket" :pageName="'[大屏展示]'" @reconnect="reconnectSocket" /> -->
  </div>
</template>

<script>
import SatStatistic from './SatStatistic.vue'
import TitleBox from './TitleBox.vue'
import StatusOverview from './StatusOverview.vue'
import KeyInformation from './KeyInformation.vue'
import AlarmChart from './AlarmChart.vue'

import SatelliteModel from 'api/sat-basic/SatelliteModel'
import UserModel from 'api/sat-basic/UserModel'

import store from 'store/store'
import { mapState } from 'vuex'

export default {
  components: {
    SatStatistic,
    TitleBox,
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
          value: 0,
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
      overviewId: '',
      messageId: '',
      keyInformations: [],
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.monitorCenter.satellite,
      isShowKeyInformations: (state) => state.monitorCenter.isShowKeyInformations,
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
      satelliteOptions: (state) => state.monitorCenter.satelliteOptions,
    }),
  },
  watch: {
    satellite() {
      this.scrollBottom()
    },
  },
  methods: {
    /**
     * 曲线查询
     */
    async curveQuery(item) {
      if (item.msgType === 1) return
      this.$EventBus.$emit('openAlarmChart', item)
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
     * 获取卫星汇总信息
     */
    async startAutoGetUserMessage() {
      const messageId = this.$fun.getSnowFlakeId()
      this.messageId = messageId
      while (!this.isExit && this.messageId === messageId) {
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(1000 * 12)
          continue
        }
        console.log(messageId)
        const satelliteName = this.satellite?.label || null
        const promise = await UserModel.getUserScreenMessage(satelliteName)
        if (promise?.data?.status) {
          this.keyInformations = promise.data.info
        }
        await this.$threadUtil.sleep(1000 * 3)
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
    async getParamTotal() {
      const overviewId = this.$fun.getSnowFlakeId()
      this.overviewId = overviewId
      while (!this.isExit && this.overviewId === overviewId) {
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(1000 * 12)
          continue
        }
        const satelliteId = this.currentSatelliteId || null
        const promise = await SatelliteModel.getParamTotal(satelliteId)
        if (promise?.data?.status) {
          this.overview.forEach((e) => {
            e.value = promise.data.info[e.key]
          })
        }
        await this.$threadUtil.sleep(1000 * 12)
      }
    },
    changeSatelliteId(id) {
      this.currentSatelliteId = id
      this.updateVuexSatellite()
      this.startAutoGetUserMessage()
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
      this.getParamTotal()
      store.commit('monitorCenter/SET_SATELLITE', satellite)
    },
  },
  async created() {
    /* 获取卫星汇总信息 */
    this.getTotalInfo()
    /* 获取参数统计信息 */
    this.getParamTotal()
    /* 获取信息 */
    this.startAutoGetUserMessage()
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
