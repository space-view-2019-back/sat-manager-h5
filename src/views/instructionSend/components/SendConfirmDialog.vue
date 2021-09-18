<template>
  <el-dialog
    class="main-dialog"
    title="指令发送确认"
    :visible.sync="visible"
    width="40%">
    <el-form>
      <el-form-item label="任务类型:">
        <u-table
          :data="insList"
          :border="false" size="small"
          show-body-overflow="tooltip"
          fit stripe beautifyTable>
          <u-table-column align="center" type="index" label="序号" width="55"/>
          <u-table-column align="center" label="指令名称" prop="name" min-width="80"/>
          <u-table-column align="center" label="指令内容" prop="contentBlock" min-width="80"/>
        </u-table>
      </el-form-item>

      <el-form-item label="是否切换地面站:">
        <el-radio-group
          v-model="isChangeStation"
          @change="getStationDetail">
          <el-radio :label="true">切换</el-radio>
          <el-radio :label="false">不切换</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="isChangeStation" label="地面站:">
        <el-select v-model="newStationId">
          <el-option
            v-for="(item, index) in stationOptions"
            :key="index"
            :label="item.name"
            :value="item.id">
            <span style="float: left">{{ item.name }}</span>
            <span style="float: right; color: #ff8f00; font-size: 13px">{{ item.info }}</span>
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false" size="small">取 消</el-button>
      <el-button type="primary" @click="onSendConfirm" size="small">确定发送</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapState } from '_vuex@3.6.2@vuex'
import StationModel from 'api/sat-station/StationModel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'

export default {
  data () {
    return {
      visible: false,
      type: null, // 1-盲发 2-添加序列
      insList: [],
      isChangeStation: false,
      newStationId: null,
      stationOptions: [],
      planStationInfo: {}
    }
  },
  methods: {
    /**
     * 获取当前遥测圈次地面站详情,计划地面站、当前遥测接收地面站、当前指令发送地面站
     */
    async getPlanStationInfo () {
      let promise = await StationModel.getPlanStationInfo(this.satellite.id, this.currentPlan.id)
      this.planStationInfo = promise.data.info
    },
    markPlanStationInfo () {
      let {
        planned,
        receive,
        send
      } = this.planStationInfo
      if (planned) {
        let targetIndex = this.stationOptions.findIndex(item => item.id === planned)
        if (targetIndex !== -1) {
          this.$set(this.stationOptions[targetIndex], 'info', '计划')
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
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, '测控')
      this.stationOptions = promise.data.info
    },
    async showDialog (type, insList) {
      this.type = type
      this.insList = this.$objectUtil.deepClone(insList)
      this.isChangeStation = false
      this.newStationId = null
      await this.showInsContent()
      await this.getStationDetail()
      this.visible = true
    },
    async showInsContent () {
      let filterList = this.insList.filter(item => [1, 2].indexOf(item.type) !== -1)
      let idContentMap = {}
      if (this.$arrayUtil.isNotEmpty(filterList)) {
        let insIdList = filterList.map(item => item.id)
        let promise = await InstructionModel.showInsContent(insIdList)
        let contentList = promise.data.info
        contentList.forEach(item => {
          idContentMap[item.id] = item.contentBlock
        })
      }

      for (let ins of this.insList) {
        switch (ins.type) {
          case 1:
          case 2: {
            ins.contentBlock = idContentMap[ins.id]
            break
          }
          default: {
            ins.contentBlock = ins.content
          }
        }
      }
    },
    onSendConfirm () {
      switch (this.type) {
        case 1:
          /* 指令盲发 */
          this.$parent.sendInsDirectly(this.newStationId, this.insList[0])
          break
        case 2:
          /* 添加序列 */
          this.$parent.insertInsList(this.newStationId)
          break
        default:
      }
      this.visible = false
    },
    async getStationDetail () {
      await this.getPlanStationInfo()
      await this.getStationOptions()
      this.markPlanStationInfo()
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

<style rel="stylesheet/scss" lang="scss" scoped>
.main-dialog {
  /deep/ > .el-dialog__body {
    height: 800px;
  }
}
</style>
