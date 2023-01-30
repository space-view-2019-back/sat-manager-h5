<template>
  <div>
    <div class="right-container">
      <div class="sat-transit-information">
        <div class="transit-icon">
          <el-button type="text" @click="goTransitInfoPage">
            <svg class="icon" fill="currentColor" aria-hidden="true">
              <use xlink:href="#iconjinru"/>
            </svg>
          </el-button>
        </div>
        <div class="title">卫星测控圈次过境信息</div>
        <div class="sub-title">
          <span>[SAT]</span>
          <span>Satellite List of Constellation</span>
        </div>
        <div :class="['transit-informations',{'transit-informations-full':!auth('showDutyStaff', $route)}]">
          <div class="information-scroll-container">
            <div class="information-scroll">
              <transit-information
                v-for="(item, index) in transitDetailsArr"
                :serial="index"
                :key="index"
                :transitDetails="item"
              />
            </div>
          </div>
          <transit-statistics
            class="transit-statistics"
            :statistics="statistics"
            :overview="overview"
          />
        </div>
        <duty-staff
          v-if="auth('showDutyStaff', $route)"
          :persons="dutyPersons"
        />
      </div>
    </div>
    <div class="mask"></div>
  </div>
</template>

<script>
import $ from 'jquery'
import authMixin from '@/mixins/authMixin'

import TransitInformation from 'components/TransitInformation.vue'
import TransitStatistics from './TransitStatistics.vue'
import DutyStaff from './DutyStaff.vue'

import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'

export default {
  mixins: [authMixin],
  components: {
    TransitInformation,
    TransitStatistics,
    DutyStaff
  },
  data () {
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
      // 总览
      overview: [
        {
          title: '正常',
          key: 'normalCount',
          value: null,
        },
        {
          title: '警告',
          key: 'warningCount',
          value: null,
        },
        {
          title: '异常',
          key: 'exceptionCount',
          value: null,
        },
        {
          title: '故障',
          key: 'errorCount',
          value: null,
        },
      ],
      //值班人员
      dutyPersons: [],
      isExit: false, // 是否退出组件
      isAutoFocus: true, // 是否自动聚焦
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
    }
  },
  methods: {
    /**
     * 切到过境信息页面
     */
    goTransitInfoPage () {
      this.$router.push('/transitInformation')
    },
    async getSendDirectlyUser () {
      while (!this.isExit) {
        const promise = await TelemetryPlanModel.getSendDirectlyUser()
        if (promise?.data?.status) {
          this.dutyPersons = promise.data.info
        }
        await this.$threadUtil.sleep(1000 * 60 * 10)
      }
    },
    async getTelemetryPlanTotal () {
      while (!this.isExit) {
        const promise = await TelemetryPlanModel.getTelemetryPlanTotal()
        if (promise?.data?.status) {
          this.transitDetailsArr = promise.data.info.planList
          this.statistics.forEach((e) => {
            e.value = promise.data.info[e.key]
          })
        }
        await this.$threadUtil.sleep(1000 * 10)
      }
    },
    async getParamTotal () {
      while (!this.isExit) {
        const promise = await SatelliteModel.getParamTotal()
        if (promise?.data?.status) {
          this.overview.forEach((e) => {
            e.value = promise.data.info[e.key]
          })
        }
        await this.$threadUtil.sleep(1000 * 12)
      }
    },
    /**
     * 自动聚焦到正在过境
     */
    async startAutoFocusOnTransiting () {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.isAutoFocus) {
          const transitContainer = $('.information-scroll-container')[0]
          const transitInfoHeight = $('.transit-information')[0]?.clientHeight
          const transitContainerOffset = $(transitContainer).offset()
          /* 如果没有正在过境的，就聚焦到未过境的 */
          const scrollToContainerOffset =
            $($('.transiting')[0])?.offset() || $($('.no-transit')[0])?.offset()
          if (!scrollToContainerOffset || !transitContainerOffset || !transitInfoHeight) {
            await this.$threadUtil.sleep(300)
            continue
          }
          const scrollTop =
            scrollToContainerOffset.top -
            transitContainerOffset.top +
            transitContainer.scrollTop -
            transitInfoHeight * 0.712
          $(transitContainer).animate({ scrollTop: scrollTop }, 300)
        }
        await this.$threadUtil.sleep(5000)
      }
    },
    /**
     * 鼠标滚动发送进度栏时自动暂停
     */
    smartSuspendAutoFocus () {
      $('.information-scroll')[0].addEventListener('wheel', () => {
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
  async created () {
    /* 获取值班人员信息 */
    this.getSendDirectlyUser()
    /* 获取圈次信息统计 */
    this.getTelemetryPlanTotal()
    /* 获取参数统计信息 */
    this.getParamTotal()
  },
  mounted () {
    this.startAutoFocusOnTransiting()
    this.smartSuspendAutoFocus()
  },
  beforeDestroy () {
    this.isExit = true
  },
}
</script>

<style lang="scss" scoped>
$green-color: #18fefe;

.right-container {
  position: absolute;
  right: 0px;
  top: 0px;
  width: 260px;
  height: calc(100vh - 97px);
  padding: 97px 18px 0;
  z-index: 8;
  background-color: rgba(0, 0, 0, 0.27);
  backdrop-filter: blur(20px);

  .sat-transit-information {
    position: relative;

    .transit-icon {
      position: absolute;
      top: 5px;
      right: -18px;

      .el-button {
        color: #676767;
        padding: 0;
        margin: 0;

        &:hover {
          color: #18fefe;
        }
      }
    }

    .title {
      color: #fff;
      font-size: 24px;
      line-height: 30px;
    }

    .sub-title {
      color: #808080;
      font-size: 12px;

      span:nth-child(1) {
        color: $green-color;
        margin-right: 2px;
      }
    }

    .transit-informations-full {
      height: calc(100vh - 164px) !important;
    }

    .transit-informations {
      position: relative;
      width: 260px;
      height: calc(100vh - 430px);

      .information-scroll-container {
        width: 190px;
        height: 100%;
        overflow: auto;
      }

      .transit-statistics {
        position: absolute;
        right: 0;
        top: 0;
      }
    }
  }
}

.mask {
  position: absolute;
  top: 0;
  right: 0;
  width: 296px;
  height: 100vh;
  background: url('~@/assets/images/bigScreen/background-right.png') no-repeat 0;
  background-size: 100% 100%;
  z-index: 3;
}
</style>
