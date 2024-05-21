<template>
  <div class="right-container" :class="{ 'hidden-right': !isShowKeyInformations }">
    <title-box
      iconUrl="transit"
      titleCn="过境圈次信息"
      titleEn="Satellite list of Constellation"
    />
    <!-- 多星过境统计 -->
    <div class="multiple-transit-statistics" v-if="!isSingleTransitDetails">
      <transit-statistics class="transit-statistics" :statistics="statistics" />
      <div class="information-scroll-container">
        <transit-information
          v-for="(item, index) in transitDetailsArr"
          :serial="index"
          :key="index"
          showTopInfo
          :transitDetails="item"
          @goSingleTransitDetails="goSingleTransitDetails(item)"
        />
      </div>
    </div>
    <!-- 单星详情 -->
    <SingleSatelliteTransit
      v-else
      :transitDetailsArr="getSingleTransitDetailsArr"
      :currentPlan="currentPlan"
      @goMultipleTransitDetails="goMultipleTransitDetails"
    />
  </div>
</template>

<script>
import $ from 'jquery'
import authMixin from '@/mixins/authMixin'

import TransitInformation from 'components/TransitInformation.vue'
import TransitStatistics from './TransitStatistics.vue'
import TitleBox from './TitleBox.vue'
import SingleSatelliteTransit from './SingleSatelliteTransit.vue'

import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import { mapState } from 'vuex'

export default {
  mixins: [authMixin],
  components: {
    TransitInformation,
    TransitStatistics,
    TitleBox,
    SingleSatelliteTransit,
  },
  data() {
    return {
      transitDetailsArr: [],
      // 过境统计
      statistics: [
        {
          title: '已过境',
          key: 'endCount',
          value: null,
        },
        {
          title: '过境中',
          key: 'startCount',
          value: null,
        },
        {
          title: '即将过境',
          key: 'soonStartCount',
          value: null,
        },
        {
          title: '未过境',
          key: 'unStartCount',
          value: null,
        },
      ],
      isExit: false, // 是否退出组件
      isAutoFocus: true, // 是否自动聚焦
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
      isSingleTransitDetails: false,
      // 被点击的圈次
      currentPlan: null,
      id: '',
    }
  },
  watch: {
    satellite: {
      handler() {
        this.isSingleTransitDetails = false
        this.currentPlan = null
        const id = this.$fun.getSnowFlakeId()
        this.id = id
        this.getTelemetryPlanTotal(id)
      },
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.monitorCenter.satellite,
      isShowKeyInformations: (state) => state.monitorCenter.isShowKeyInformations,
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
    }),
    getSingleTransitDetailsArr() {
      if (this.currentPlan?.satelliteId) {
        return this.transitDetailsArr.filter(
          (e) => e.satelliteId === this.currentPlan.satelliteId
        )
      } else {
        return this.transitDetailsArr
      }
    },
  },
  methods: {
    async getTelemetryPlanTotal(id) {
      while (!this.isExit && this.id === id) {
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(1000 * 3)
          continue
        }
        const satelliteId = this.satellite?.value || null
        const promise = await TelemetryPlanModel.getTelemetryPlanTotal(true, satelliteId)
        if (promise?.data?.status) {
          this.transitDetailsArr = promise.data.info.planList

          this.statistics.forEach((e) => {
            e.value = promise.data.info[e.key]
          })
        }
        this.id = id
        await this.$threadUtil.sleep(1000 * 3)
      }
    },
    async startAutoFocusOnTransiting() {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.showTransitInformation) {
          await this.$threadUtil.sleep(5000)
          continue
        }
        if (this.isAutoFocus) {
          const transitingElement = document.querySelector('.transiting')
          const noTransitingElement = document.querySelector('.no-transit')
          const target = (transitingElement || noTransitingElement)?.parentNode
            ?.parentNode
          if (!target) {
            await this.$threadUtil.sleep(300)
            continue
          }
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        }
        await this.$threadUtil.sleep(5000)
      }
    },
    /**
     * 鼠标滚动发送进度栏时自动暂停
     */
    smartSuspendAutoFocus() {
      $('.information-scroll-container')[0].addEventListener('wheel', () => {
        this.isAutoFocus = false
        if (this.autoFocusTimeoutId) {
          /* 暂停自动聚焦 */
          clearInterval(this.autoFocusTimeoutId)
          this.autoFocusTimeoutId = null
        }
        /* 开始自动聚焦启用计时器 */
        this.autoFocusTimeoutId = setTimeout(() => {
          /* 启用自动聚焦 */
          this.isAutoFocus = true
        }, 3000)
      })
    },
    /**
     * 切换到单星详情
     */
    goSingleTransitDetails(item) {
      console.log(item)
      this.currentPlan = item
      this.isSingleTransitDetails = true
    },
    goMultipleTransitDetails() {
      this.currentPlan = ''
      this.isSingleTransitDetails = false
    },
  },
  async created() {
    /* 获取圈次信息统计 */
    this.id = ''
    this.getTelemetryPlanTotal('')
  },
  mounted() {
    setTimeout(() => {
      this.startAutoFocusOnTransiting()
    }, 4000)
    this.smartSuspendAutoFocus()
  },
  beforeDestroy() {
    this.isExit = true
  },
}
</script>

<style lang="scss" scoped>
.right-container {
  position: fixed;
  right: 0px;
  top: 72px;
  padding: 16px 4px;
  margin: 16px;
  width: calc(360px - 4 * 2px);
  height: calc(100vh - 72px - 16 * 2px - 16 * 2px);
  border-radius: 12px;
  z-index: 9;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  transition: right 0.3s;
  .multiple-transit-statistics {
    height: calc(100% - 43px);
    .information-scroll-container {
      width: 100%;
      height: calc(100% - 76px - 30px - 8px);
      padding-bottom: 30px;
      overflow: auto;
    }
  }
}
.hidden-right {
  right: -400px;
  transition: right 0.3s;
}
</style>
