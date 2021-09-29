<template>
  <el-dialog
    width="70%"
    title="圈次合并"
    :visible.sync="isVisible">

    <div class="block-item">
      <p class="title">待合并圈次</p>
      <u-table
        :data="mergePlans"
        stripe beautifyTable
        :border="false"
        empty-text="暂无数据..."
        show-body-overflow="tooltip">
        <u-table-column label="序号" type="index" align="center" width="50"/>
        <u-table-column label="圈次代号" align="center" min-width="220" prop="code"/>
        <u-table-column label="预计开始时间" align="center" min-width="220" prop="scheduledStartTime"/>
        <u-table-column label="预计结束时间" align="center" min-width="220" prop="scheduledEndTime"/>
        <u-table-column label="遥测接收地面站" align="center" min-width="220" prop="receiveStation.name"/>
        <u-table-column label="指令发送地面站" align="center" min-width="220" prop="sendStation.name"/>
      </u-table>
    </div>

    <div class="block-item">
      <p class="title">测控接收地面站</p>
      <el-select
        v-model="receiveStationId"
        placeholder="测控接收地面站">
        <el-option
          v-for="item in option.stations"
          :key="item.id"
          :label="item.name"
          :value="item.id"/>
      </el-select>
    </div>

    <div class="block-item">
      <p class="title">指令发送地面站</p>
      <el-select
        v-model="sendStationId"
        placeholder="测控圈次地面站">
        <el-option
          v-for="item in option.stations"
          :key="item.id"
          :label="item.name"
          :value="item.id"/>
      </el-select>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="onCancel">取 消</el-button>
      <el-button type="primary" @click="onConfirm">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'
import TelemetryPlanModel from 'api/sat-task/TelemetryPlanModel'

export default {
  data () {
    return {
      isVisible: false,
      mergePlans: [],
      receiveStationId: null,
      sendStationId: null,
      option: {
        stations: []
      }
    }
  },
  methods: {
    async showDialog (mergePlans) {
      this.mergePlans = mergePlans
      this.isVisible = true
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, '测控')
      this.option.stations = promise.data.info
    },
    async onConfirm () {
      let mergeStationIds = this.mergePlans.map(item => item.id)
      let promise = await TelemetryPlanModel.merge(mergeStationIds, this.receiveStationId, this.sendStationId)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('测控圈次合并成功！')
        this.isVisible = false
        this.$EventBus.$emit('confirmMerge')
      }
    },
    onCancel () {
      this.$EventBus.$emit('confirmMerge')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.title {
  color: #303133;
  font-weight: bold;
  font-size: 16px;
}

.block-item {
  margin-bottom: 30px;
}
</style>
