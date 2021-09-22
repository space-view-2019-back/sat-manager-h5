<template>
  <div>
    <div class="page-header-common" >
      <!-- 星座卫星选择头 -->
      <el-popover
        :visible-arrow="false"
        :width="constellationContainerWidth"
        class="instruction-send-constellation-header__popover" placement="bottom-start"
        popper-class="instruction-send-constellation-header__popover-content"
        trigger="hover">
        <el-button slot="reference">
          <!-- 星座/卫星信息面包屑 -->
          <el-breadcrumb separator=">">
            <el-breadcrumb-item>{{ satellite && satellite.constellation }}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ satellite && satellite.cnName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </el-button>
        <ConstellationHeader @onSatelliteChange="onSatelliteChange"/>
      </el-popover>

      <!-- 圈次选择 -->
      <span class="instruction-send-constellation-header__plan-select" @click.stop="openPlanSelectPage">
      {{ `${currentPlan ? currentPlan.code + ' ' + currentPlan.station : '圈次选择'}` }}
    </span>
    </div>
    <PlanSelectPage
      ref="PlanSelectPage"
      :missionType="1"
      :satelliteId="satellite && Number(satellite.id)"
      @onPlanSelected="onPlanSelected"/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import PlanSelectPage from 'components/PlanSelectPage'
import ConstellationHeader from 'components/ConstellationHeader'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'

export default {
  components: {
    PlanSelectPage,
    ConstellationHeader
  },
  data () {
    return {
      constellationContainerWidth: 0
    }
  },
  mounted () {
    this.getConstellationContainerWidth()
  },
  methods: {
    async onSatelliteChange (satellite) {
      /* 设置Vuex中的当前卫星 */
      store.commit('instructionSend/SET_SATELLITE', satellite)

      /* 获取新卫星的上一圈测控圈次或当前正过境测控圈次 */
      let promise = await SatelliteModel.preTelemetryPlan(satellite.id)
      let planInfo = promise.data.info
      if (!planInfo) {
        this.$toastUtil.showMessage('当前卫星无上一圈或正过境圈次！', 'warning', 5000)
        store.commit('instructionSend/SET_CURRENT_PLAN', null)
        return
      }
      store.commit('instructionSend/SET_CURRENT_PLAN', planInfo)
    },
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('constellation-container')[0].offsetWidth - 10
    },
    openPlanSelectPage () {
      this.$refs.PlanSelectPage.openPlanSelectPage()
    },
    onPlanSelected (plan) {
      this.$toastUtil.showMessage('测控圈次变更成功！', 'success')
      store.commit('instructionSend/SET_CURRENT_PLAN', plan)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.instructionSend.satellite,
      currentPlan: state => state.instructionSend.currentPlan
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.page-header-common {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 20px;
}

.instruction-send-constellation-header {
  /* popover对应的触发按钮与按钮内容 */
  &__popover {
    button {
      width: 100%;
      //background: #f8f8f8;
      border: none;
    }

    /* popover header的内容框 */
    .el-popover__reference {
      width: 86%;
    }

    .el-breadcrumb__inner {
      font-size: 13px;
      font-weight: bold !important;
    }
  }

  /* 圈次选择按钮 */
  &__plan-select {
    cursor: pointer;
    color: #2b9ad2;
  }

  /* popover对应内容container */
  &__popover-content {
    margin-top: 3px !important;
    padding: 0 !important;
  }
}
</style>
