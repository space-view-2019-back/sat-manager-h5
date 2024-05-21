<template>
  <div class="right-container-single">
    <!-- 过境统计 -->
    <DutyStaff :dutyPersons="getDutyPersons" v-if="getDutyPersons.length > 0" />
    <div class="single-information-scroll-container">
      <transit-information
        v-for="(item, index) in transitDetailsArr"
        :serial="index"
        :key="index"
        :transitDetails="item"
        showTime
        showTopInfo
        :class="{ 'last-transit': transitDetailsArr.length - 1 === index }"
      />
    </div>
    <RealTimeFrame
      :stopUpdate="showTransitInformation"
      :currentPlan="currentPlan"
      class="real-time-frame"
      identify="single"
    />
    <div
      class="instruction-queue"
      :class="{ 'instruction-queue-larger': getDutyPersons.length === 0 }"
    >
      <InstructionQueue :currentPlan="currentPlan" identify="single" />
    </div>
    <el-button type="text" @click="$emit('goMultipleTransitDetails')">
      <svg-icon icon="back" />
    </el-button>
  </div>
</template>

<script>
import $ from 'jquery'
import authMixin from '@/mixins/authMixin'

import TransitInformation from 'components/TransitInformation.vue'
import TransitStatistics from './TransitStatistics.vue'
import DutyStaff from './DutyStaff.vue'

import TitleBox from './TitleBox.vue'
import RealTimeFrame from './RealTimeFrame.vue'
import InstructionQueue from './InstructionQueue.vue'
import { mapState } from 'vuex'

export default {
  mixins: [authMixin],
  components: {
    TransitInformation,
    TransitStatistics,
    DutyStaff,
    TitleBox,
    RealTimeFrame,
    InstructionQueue,
  },
  props: {
    transitDetailsArr: {
      type: Array,
      default: () => [],
    },
    currentPlan: {
      type: Object,
      default: () => {},
    },
    dutyPersons: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      isExit: false, // 是否退出组件
      isAutoFocus: true, // 是否自动聚焦
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
    }
  },
  computed: {
    ...mapState({
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
    }),
    getDutyPersons() {
      return this.transitDetailsArr.filter((e) => e.caretakerUser)
    },
  },
  methods: {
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
            /*  */
            const lastTransitElement = document.querySelector('.last-transit')
            lastTransitElement?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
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
      $('.single-information-scroll-container')[0].addEventListener('wheel', () => {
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
  },
  mounted() {
    setTimeout(() => {
      this.startAutoFocusOnTransiting()
    }, 3000)
    this.smartSuspendAutoFocus()
  },
  beforeDestroy() {
    this.isExit = true
  },
}
</script>

<style lang="scss" scoped>
.right-container-single {
  position: relative;
  margin-top: 20px;
  height: calc(100% - 43px - 20px);
  z-index: 8;
  .single-information-scroll-container {
    width: 100%;
    height: 85px;
    margin-top: 8px;
    overflow: scroll;
    scroll-snap-type: y proximity; /* 启用垂直方向的滚动停靠 */
    .last-transit {
      margin-bottom: 0;
    }
  }
  .real-time-frame {
    width: 100%;
    height: 150px;
    margin-top: 16px;
  }
  .instruction-queue {
    margin-top: 8px;
    height: calc(100% - 394px);
  }
  .instruction-queue-larger {
    height: calc(100% - 394px + 116px);
  }
  .el-button {
    position: absolute;
    bottom: 10px;
    right: 10px;
    z-index: 10;
    padding: 4px;
    background-color: #2e2e2f;
  }
}
</style>
