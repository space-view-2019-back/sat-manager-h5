<template>
  <el-select
    v-model="newStationId"
    @change="onStationChange">
    <el-option
      v-for="(item, index) in stationOptions"
      :key="index"
      :label="item.name"
      :value="item.id">
      <span style="float: left">{{ item.name }}</span>
      <span style="float: right; color: #ff8f00; font-size: 13px">{{ item.info }}</span>
    </el-option>
  </el-select>
</template>

<script>
import StationModel from 'api/sat-station/StationModel'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'
import { mapState } from 'vuex'

export default {
  props: {
    satelliteId: {
      type: String
    }
  },
  data () {
    return {
      newStationId: null,
      stationOptions: [],
      planStationInfo: {}
    }
  },
  mounted () {
    this.getStationDetail()
  },
  methods: {
    /**
     * 获取当前遥测圈次地面站详情,计划地面站、当前遥测接收地面站、当前指令发送地面站
     */
    async getPlanStationInfo () {
      let promise = await StationModel.getPlanStationInfo(this.satelliteId, this.currentPlan.id)
      this.planStationInfo = promise.data.info
    },
    /**
     * 标记当前测控圈次的计划、遥测接收、指令发送地面站
     */
    markPlanStationInfo () {
      let {
        planned,
        receive,
        send
      } = this.planStationInfo
      if (planned) {
        let targetIndex = this.stationOptions.findIndex(item => item.id === planned)
        if (targetIndex !== -1) {
          let targetStation = this.stationOptions[targetIndex]
          this.newStationId = targetStation.id
          this.$set(targetStation, 'info', '计划')
        }
      }
      if (receive) {
        let targetIndex = this.stationOptions.findIndex(item => item.id === receive)
        if (targetIndex !== -1) {
          let stationOption = this.stationOptions[targetIndex]
          this.$set(stationOption, 'info', stationOption.info ? (stationOption.info + '、遥测接收 ') : '遥测接收')
        }
      }
      if (send) {
        let targetIndex = this.stationOptions.findIndex(item => item.id === send)
        if (targetIndex !== -1) {
          let stationOption = this.stationOptions[targetIndex]
          this.$set(stationOption, 'info', stationOption.info ? (stationOption.info + '、指令发送 ') : '指令发送')
        }
      }
    },
    /**
     * 获取可选地面站
     */
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satelliteId, '测控')
      this.stationOptions = promise.data.info
    },
    async getStationDetail () {
      await this.getPlanStationInfo()
      await this.getStationOptions()
      this.markPlanStationInfo()
    },
    onStationChange () {
      try {
        this.$parent.onStationChange(this.newStationId)
      } catch (e) {
      }
    },
    getNewStationId () {
      return this.newStationId
    }
  },
  computed: {
    ...mapState({
      currentPlan: state => state.instructionSend.currentPlan
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
</style>
