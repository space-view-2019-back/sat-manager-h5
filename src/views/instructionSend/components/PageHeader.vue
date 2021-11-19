<template>
  <div>
    <div class="main-container">
      <!-- 星座卫星选择头 -->
      <el-popover
        :visible-arrow="false"
        :width="constellationContainerWidth"
        class="popover"
        placement="bottom-start"
        popper-class="popover-content"
        trigger="click">
        <el-button slot="reference">
          <!-- 星座/卫星信息面包屑 -->
          <el-breadcrumb separator=">">
            <el-breadcrumb-item>{{ satellite && satellite.constellation }}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ satellite && satellite.cnName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </el-button>
        <ConstellationHeader @onSatelliteChange="onSatelliteChange"/>
      </el-popover>

      <div>
        <!-- Tcp管理  -->
        <el-link
          v-if="permissions.includes(`${menu.id}:tcpManage`) && satellite && currentPlan"
          type="primary"
          @click="showTcpManageDialog">
          Tcp管理
        </el-link>

        <!-- 地面站切换 -->
        <PlanStationSelect
          v-if="permissions.includes(`${menu.id}:stationManage`) && satellite && currentPlan"
          ref="planStationSelect"
          class="plan-station-select"
          :satellite-id="satellite.id"
        />

        <!-- 圈次选择 -->
        <span
          class="plan-select-text"
          @click.stop="openPlanSelectPage">
          {{ `${currentPlan ? currentPlan.code : '圈次选择'}` }}
        </span>
      </div>
    </div>

    <!-- 测控圈次选择页面 -->
    <PlanSelectPage
      v-if="satellite"
      ref="planSelectPage"
      :missionType="1"
      :satelliteId="satellite && Number(satellite.id)"
      @onPlanSelected="onPlanSelected"/>

    <!-- Tcp管理Dialog -->
    <TcpManageDialog ref="tcpManageDialog"/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import PlanSelectPage from 'components/PlanSelectPage'
import ConstellationHeader from 'components/ConstellationHeader'
import PlanStationSelect from './PlanStationSelect'
import TcpManageDialog from './TcpManageDialog'
import StationModel from 'api/sat-station/StationModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'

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
    PlanSelectPage,
    ConstellationHeader,
    PlanStationSelect,
    TcpManageDialog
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
      await store.dispatch('commonState/setSatelliteInfo', satellite)
      /* 获取新卫星的上一圈测控圈次或当前正过境测控圈次 */
      let promise = await SatelliteModel.preTelemetryPlan(satellite.id)
      let planInfo = promise.data.info
      if (!planInfo) {
        this.$toastUtil.showMessage('当前卫星无上一圈或正过境圈次！', 'warning', 5000)
        store.commit('instructionSend/SET_CURRENT_PLAN', null)
        return
      }
      store.commit('instructionSend/SET_CURRENT_PLAN', planInfo)
      this.$nextTick(() => {
        this.$refs.planStationSelect.getStationDetail()
      })
    },
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('constellation-container')[0].offsetWidth - 10
    },
    openPlanSelectPage () {
      this.$refs.planSelectPage.openPlanSelectPage()
    },
    onPlanSelected (plan) {
      this.$toastUtil.showMessage('测控圈次变更成功！', 'success')
      store.commit('instructionSend/SET_CURRENT_PLAN', plan)
      this.$refs.planStationSelect.getStationDetail()
    },
    /**
     * 地面站切换时调用，由PlanStationSelect组件触发
     */
    async onStationChange (newStationId) {
      /* 地面站切换 */
      let promise = await StationModel.changeTelemetryPlanStation(this.currentPlan.id, newStationId)
      /* 切换后更新当前圈次信息 */
      store.commit('instructionSend/SET_CURRENT_PLAN', promise.data.info)
      /* 刷新地面站状态 */
      await this.$refs.planStationSelect.getStationDetail()
    },
    showTcpManageDialog () {
      this.$refs.tcpManageDialog.showDialog(this.satellite.id)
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
.popover-content {
  margin-top: 3px !important;
  padding: 0 !important;
  width: calc(100vw - 220px) !important;
}

.el-popper {
  padding: 0 !important;
}
</style>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 20px;

  /deep/ .popover {
    width: 70%;

    button {
      width: 100%;
      border: none;
    }

    .el-breadcrumb__inner {
      font-size: 13px;
      //font-weight: bold !important;
    }
  }

  /* 地面站选择 */
  /deep/ .plan-station-select {
    .el-input__inner {
      width: 200px;
      border: unset;
      color: #2b9ad2;
      padding: unset;
      text-align: center;
    }

    .el-input__suffix {
      display: none;
    }
  }

  /* 圈次选择按钮 */
  .plan-select-text {
    cursor: pointer;
    color: #2b9ad2;
  }

}
</style>
