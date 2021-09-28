<template>
  <el-dialog
    :title="modeMap[mode]"
    :visible.sync="visible"
    class="task-management-telemetry-plan__edit-dialog"
  >
    <el-tabs v-model="activeTabName" @tab-click="onTabChange">
      <el-tab-pane label="圈次管理" name="1">
        <el-form
          label-position="right"
          label-width="120px"
          style="width: 300px; margin-left:50px;"
        >
          <el-form-item v-if="mode === 'edit'" label="圈次代号" required>
            <el-input v-model="currentPlan.code" disabled type="text"/>
          </el-form-item>

          <el-form-item label="站点" required>
            <el-select
              v-model="currentPlan.stationInfo.id"
              placeholder="测控圈次地面站"
            >
              <el-option
                v-for="item in option.stations"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="预计开始时间" required>
            <el-date-picker
              v-model="currentPlan.scheduledStartTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
              @input="onScheduledTimeChange"
            />
          </el-form-item>

          <el-form-item label="预计结束时间" required>
            <el-date-picker
              v-model="currentPlan.scheduledEndTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
              @input="onScheduledTimeChange"
            />
          </el-form-item>

          <el-form-item label="时长(min)" required>
            <el-input
              v-model="currentPlan.scheduledDuration"
              disabled
              type="text"
            />
          </el-form-item>

          <el-form-item v-if="mode === 'edit'" label="实际开始时间" required>
            <el-date-picker
              v-model="currentPlan.actualStartTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item v-if="mode === 'edit'" label="实际结束时间" required>
            <el-date-picker
              v-model="currentPlan.actualEndTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="最低仰角(°)" required>
            <el-input v-model="currentPlan.minElevation" type="text"/>
          </el-form-item>

          <el-form-item label="最高仰角(°)" required>
            <el-input v-model="currentPlan.maxElevation" type="text"/>
          </el-form-item>

          <el-form-item label="卫星型号" required>
            <el-select
              v-model="currentPlan.satelliteId"
              :disabled="mode === 'edit'"
              placeholder="请选择卫星型号"
            >
              <el-option
                v-for="item in option.satellites"
                :key="item.id"
                :label="item.cnName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="值班人员" required>
            <el-select
              v-model="currentPlan.caretakerUserId"
              placeholder="值班人员"
            >
              <el-option
                v-for="item in option.caretakers"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <span slot="footer" class="dialog-footer">
      <el-popconfirm
        cancel-button-text="取消"
        confirm-button-text="确认"
        icon="el-icon-info"
        icon-color="red"
        title="是否确认删除当前圈次？"
        @confirm="removeCurrentPlan"
      >
        <el-button
          v-if="isShowButton"
          slot="reference"
          style="float: left"
          type="danger"
        >删除圈次</el-button>
      </el-popconfirm>

      <el-button @click="visible = false">
        取消
      </el-button>

      <el-button type="primary" @click="onConfirm">
        确定
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
import UserModel from 'api/sat-user/UserModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import TelemetryPlanModel from 'api/sat-task/TelemetryPlanModel'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'
import { mapState } from 'vuex'

export default {
  data () {
    return {
      visible: false,
      mode: 'create',
      activeTabName: '1',
      modeMap: {
        create: '创建圈次',
        update: '编辑圈次'
      },
      option: {
        satellites: [],
        caretakers: [],
        stations: []
      },
      currentPlan: { stationInfo: {} },
      isShowButton: true
    }
  },
  mounted () {
    this.$EventBus.$on('showTelemetryPlanDialog', plan => {
      this.mode = 'create'
      this.currentPlan = { stationInfo: {} }
      if (plan) {
        this.mode = 'edit'
        this.isShowButton = true
        this.currentPlan = this.$objectUtil.deepClone(plan)
      } else {
        this.isShowButton = false
      }
      this.visible = true
    })
    this.getSatelliteOptions()
    this.getCaretakerOptions()
    this.getStationOptions()
  },
  beforeDestroy () {
    this.$EventBus.$off('showTelemetryPlanDialog')
  },
  methods: {
    async getSatelliteOptions () {
      let promise = await SatelliteModel.querySatelliteGroup()
      let constellationData = promise.data.info
      let satelliteOptions = []
      Object.keys(constellationData).forEach(constellation => {
        satelliteOptions = satelliteOptions.concat(
          constellationData[constellation]
        )
      })
      this.option.satellites = satelliteOptions
    },
    async getCaretakerOptions () {
      let promise = await UserModel.getUsersByRoleName('运管人员')
      this.option.caretakers = promise.data.info
    },
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(
        this.satellite.id,
        '测控'
      )
      this.option.stations = promise.data.info
    },
    onTabChange () {},
    async removeCurrentPlan () {
      let ids = []
      ids.push(this.currentPlan.id)
      let promise = await TelemetryPlanModel.batchRemove(ids)
      if (promise.data.status) {
        this.$toastUtil.showMessage('测控圈次删除成功！', 'success')
        this.visible = false
        this.refreshTelemetryPlanTable()
      }
    },
    async createTelemetryPlan () {
      let {
        satelliteId,
        stationInfo,
        maxElevation,
        minElevation,
        scheduledStartTime,
        scheduledEndTime,
        scheduledDuration,
        caretakerUserId
      } = this.currentPlan
      let plan = {
        satelliteId: satelliteId,
        stationId: stationInfo.id,
        maxElevation: maxElevation,
        minElevation: minElevation,
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime,
        scheduledDuration: scheduledDuration,
        taskType: 1,
        caretakerUserId: caretakerUserId
      }
      /* 参数校验 */
      let fieldNames = Object.keys(plan)
      for (let i = 0, len = fieldNames.length; i < len; i++) {
        let fieldName = fieldNames[i]
        if (!plan[fieldName]) {
          this.$toastUtil.showMessage(`${fieldName}为空！`, 'error')
          return
        }
      }
      if (scheduledDuration <= 0) {
        this.$toastUtil.showMessage(
          '圈次预计结束时间早于圈次预计开始时间',
          'error'
        )
        return
      }
      /* 创建圈次 */
      let promise = await TelemetryPlanModel.saveBatch([plan])
      if (promise.data.status) {
        this.$toastUtil.showMessage('测控圈次创建成功！', 'success')
        this.visible = false
        this.refreshTelemetryPlanTable()
      }
    },
    async updateTelemetryPlan () {
      let {
        id,
        satelliteId,
        stationInfo,
        maxElevation,
        minElevation,
        scheduledStartTime,
        scheduledEndTime,
        actualStartTime,
        actualEndTime,
        scheduledDuration,
        caretakerUserId
      } = this.currentPlan
      let plan = {
        id: id,
        satelliteId: satelliteId,
        stationId: stationInfo.id,
        maxElevation: maxElevation,
        minElevation: minElevation,
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime,
        actualStartTime: actualStartTime,
        actualEndTime: actualEndTime,
        scheduledDuration: scheduledDuration,
        taskType: 1,
        caretakerUserId: caretakerUserId,
        detailList: []
      }
      /* 参数校验 */
      let fieldsToValidate = this.$objectUtil.deepClone(plan)
      delete fieldsToValidate.actualStartTime
      delete fieldsToValidate.actualEndTime
      delete fieldsToValidate.detailList
      let fieldNames = Object.keys(fieldsToValidate)
      for (let i = 0, len = fieldNames.length; i < len; i++) {
        let fieldName = fieldNames[i]
        if (!plan[fieldName]) {
          this.$toastUtil.showMessage(`${fieldName}为空！`, 'error')
          return
        }
      }
      if (scheduledDuration <= 0) {
        this.$toastUtil.showMessage(
          '圈次预计结束时间早于圈次预计开始时间',
          'error'
        )
        return
      }
      /* 圈次更新 */
      let insPromise = await TelemetryPlanModel.getTelemetryPlanIns(id)
      let planInstructions = insPromise.data.info
      planInstructions.forEach(ins => {
        plan.detailList.push({
          telemetryPlanInsId: ins.id
        })
      })
      let promise = await TelemetryPlanModel.update(plan)
      if (promise.data.status) {
        this.$toastUtil.showMessage('测控圈次编辑成功！', 'success')
        this.visible = false
        this.refreshTelemetryPlanTable()
      }
    },
    onConfirm () {
      if (this.mode === 'create') {
        this.createTelemetryPlan()
      } else {
        this.updateTelemetryPlan()
      }
    },
    refreshTelemetryPlanTable () {
      this.$EventBus.$emit('refreshTelemetryPlanTable')
    },
    onScheduledTimeChange () {
      if (
        !this.currentPlan.scheduledStartTime ||
        !this.currentPlan.scheduledEndTime
      ) {
        this.currentPlan.scheduledDuration = 0
        return
      }
      let timeEnd = new Date(this.currentPlan.scheduledEndTime).getTime()
      let timeStart = new Date(this.currentPlan.scheduledStartTime).getTime()
      this.currentPlan.scheduledDuration = (
        (timeEnd - timeStart) /
        60000
      ).toFixed(2)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.task-management-telemetry-plan__edit-dialog {
  .el-dialog__body {
    height: 60vh;

    .el-tabs__content {
      height: 52vh;
      overflow-y: scroll;

      &::-webkit-scrollbar {
        display: block !important;
      }
    }
  }
}
</style>
