<template>
  <el-dialog
    class="edit-dialog"
    :title="modeMap[mode]"
    :visible.sync="visible"
    :close-on-click-modal="false">
    <el-tabs v-model="activeTabName">
      <el-tab-pane label="圈次管理" name="planManagement">
        <el-form label-position="right" label-width="120px" style='width: 300px; margin-left:50px;'>
          <el-form-item v-if="mode==='update'" label="圈次代号" required>
            <el-input type="text" v-model="currentPlan.code" disabled/>
          </el-form-item>

          <el-form-item label="数据上注圈次" required>
            <el-switch
              v-model="currentPlan.uploadFlag"/>
          </el-form-item>

          <el-form-item label="遥测接收地面站" required>
            <el-select v-model="currentPlan.receiveStationId" placeholder="遥测接收地面站">
              <el-option v-for="item in option.stations" :key="item.id"
                         :label="item.name" :value="item.id"/>
            </el-select>
          </el-form-item>

          <el-form-item label="指令发送地面站" required>
            <el-select v-model="currentPlan.sendStationId" placeholder="指令发送地面站">
              <el-option v-for="item in option.stations" :key="item.id"
                         :label="item.name" :value="item.id"/>
            </el-select>
          </el-form-item>

          <el-form-item label="预计开始时间" required>
            <el-date-picker v-model="currentPlan.scheduledStartTime" type="datetime"
                            placeholder="选择日期时间" value-format="yyyy-MM-dd HH:mm:ss"
                            @input="onScheduledTimeChange"/>
          </el-form-item>

          <el-form-item label="预计结束时间" required>
            <el-date-picker v-model="currentPlan.scheduledEndTime" type="datetime"
                            placeholder="选择日期时间" value-format="yyyy-MM-dd HH:mm:ss"
                            @input="onScheduledTimeChange"/>
          </el-form-item>

          <el-form-item label="时长(min)" required>
            <el-input type="text" v-model="currentPlan.scheduledDuration" disabled/>
          </el-form-item>

          <el-form-item v-if="mode==='update'" label="实际开始时间" required>
            <el-date-picker v-model="currentPlan.actualStartTime" type="datetime" placeholder="选择日期时间"
                            value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>

          <el-form-item v-if="mode==='update'" label="实际结束时间" required>
            <el-date-picker v-model="currentPlan.actualEndTime" type="datetime" placeholder="选择日期时间"
                            value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>

          <el-form-item label="最低仰角(°)" required>
            <el-input type="text" v-model="currentPlan.minElevation"/>
          </el-form-item>

          <el-form-item label="最高仰角(°)" required>
            <el-input type="text" v-model="currentPlan.maxElevation"/>
          </el-form-item>

          <el-form-item label="卫星型号" required>
            <el-select v-model="currentPlan.satelliteId" placeholder="请选择卫星型号" :disabled="mode==='update'">
              <el-option
                v-for="item in option.satellites"
                :key="item.id"
                :label="item.cnName"
                :value="item.id"/>
            </el-select>
          </el-form-item>

          <el-form-item label="值班人员" required>
            <el-select v-model="currentPlan.caretakerUserId" placeholder="值班人员">
              <el-option
                v-for="item in option.caretakers"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane v-if="mode==='update'" label="值班日志" name="dutyManagement">
        <el-form label-position="right" label-width="120px" style='margin-left:50px;'>
          <el-form-item label="分系统异常" required>
            <div class="error-log-container">
              <div
                class="error-log-item"
                v-for="key in Object.keys(systemLogTemp)"
                :key="key">
                <el-select
                  class="system-type-select"
                  filterable
                  allow-create
                  v-model="systemLogTemp[key].type"
                  placeholder="请选择异常分系统">
                  <el-option
                    v-for="item in option.systemType"
                    :key="item"
                    :label="item"
                    :value="item">
                  </el-option>
                </el-select>

                <el-input
                  class="error-log-input"
                  placeholder="请输入对应分系统异常描述"
                  v-model="systemLogTemp[key].description"
                  clearable>
                </el-input>

                <i
                  class="operate-icon el-icon-circle-plus"
                  @click="addErrorLog"
                />
                <i
                  class="operate-icon el-icon-remove"
                  @click="removeErrorLog(key)"
                />
              </div>
            </div>
          </el-form-item>

          <el-form-item label="值班日志" required>
            <el-input
              class="duty-log-textarea"
              type="textarea"
              :rows="10"
              placeholder="请输入值班日志"
              v-model="currentPlan.dutyLog">
            </el-input>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <span slot="footer" class="dialog-footer">
      <el-popconfirm
        v-if="mode=== 'update'"
        confirm-button-text='确认'
        cancel-button-text='取消'
        icon="el-icon-info"
        icon-color="red"
        title="是否确认删除当前圈次？"
        @confirm="removeCurrentPlan">
        <el-button
          type="danger"
          style="float: left"
          slot="reference">
          删除圈次
        </el-button>
      </el-popconfirm>

      <el-button
        @click="visible = false">
        取消
      </el-button>

      <el-button
        type="primary"
        @click="onConfirm">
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
      activeTabName: 'planManagement',
      modeMap: {
        create: '创建圈次',
        update: '编辑圈次'
      },
      option: {
        systemType: ['星载机', '测控', '数传', 'GNSS', '控制', '载荷', '电源', '地面站', '运管', '其它'],
        satellites: [],
        caretakers: [],
        stations: []
      },
      currentPlan: {},
      /* 用于存储分系统错误日志信息的临时对象 */
      systemLogTemp: null
    }
  },
  mounted () {
    this.$EventBus.$on('showTelemetryPlanDialog', (plan) => {
      this.mode = 'create'
      this.currentPlan = {}
      this.initSystemLogTemp()
      if (plan) {
        this.mode = 'update'
        this.currentPlan = this.$objectUtil.deepClone(plan)
        this.onScheduledTimeChange()
        if (plan.errorLog) {
          this.systemLogTemp = JSON.parse(plan.errorLog)
        }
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
        satelliteOptions = satelliteOptions.concat(constellationData[constellation])
      })
      this.option.satellites = satelliteOptions
    },
    async getCaretakerOptions () {
      let promise = await UserModel.getUsersByRoleName(this.satellite.id, '运管人员')
      this.option.caretakers = promise.data.info
    },
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, '测控')
      this.option.stations = promise.data.info
    },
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
        receiveStationId,
        sendStationId,
        maxElevation,
        minElevation,
        scheduledStartTime,
        scheduledEndTime,
        scheduledDuration,
        caretakerUserId,
        uploadFlag
      } = this.currentPlan
      let plan = {
        satelliteId: satelliteId,
        receiveStationId: receiveStationId,
        sendStationId: sendStationId,
        maxElevation: maxElevation,
        minElevation: minElevation,
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime,
        taskType: 1,
        caretakerUserId: caretakerUserId,
        uploadFlag: uploadFlag || false
      }
      /* 参数校验 */
      let fieldNames = Object.keys(plan)
      for (let i = 0, len = fieldNames.length; i < len; i++) {
        let fieldName = fieldNames[i]
        if (this.$objectUtil.isNull(plan[fieldName])) {
          this.$toastUtil.showMessage(`${fieldName}为空！`, 'error')
          return
        }
      }
      if (scheduledDuration <= 0) {
        this.$toastUtil.showMessage('圈次预计结束时间早于圈次预计开始时间', 'error')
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
      /* 剔除无数据日志 */
      let systemLogTemp = {}
      Object.keys(this.systemLogTemp).forEach(key => {
        let item = this.systemLogTemp[key]
        if (item.type && item.description) {
          systemLogTemp[key] = item
        }
      })
      /* 无正确数据则置空避免入库 */
      if (!Object.keys(systemLogTemp).length) {
        systemLogTemp = undefined
      }

      let {
        id,
        satelliteId,
        receiveStationId,
        sendStationId,
        maxElevation,
        minElevation,
        scheduledStartTime,
        scheduledEndTime,
        actualStartTime,
        actualEndTime,
        scheduledDuration,
        caretakerUserId,
        dutyLog,
        uploadFlag = false
      } = this.currentPlan
      let plan = {
        id: id,
        satelliteId: satelliteId,
        receiveStationId: receiveStationId,
        sendStationId: sendStationId,
        maxElevation: maxElevation,
        minElevation: minElevation,
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime,
        actualStartTime: actualStartTime,
        actualEndTime: actualEndTime,
        scheduledDuration: scheduledDuration,
        taskType: 1,
        caretakerUserId: caretakerUserId,
        detailList: [],
        dutyLog: dutyLog,
        errorLog: systemLogTemp ? JSON.stringify(systemLogTemp) : '',
        uploadFlag: uploadFlag || false
      }

      /* 参数校验 */
      let fieldsToValidate = this.$objectUtil.deepClone(plan)
      delete fieldsToValidate.actualStartTime
      delete fieldsToValidate.actualEndTime
      delete fieldsToValidate.detailList
      delete fieldsToValidate.dutyLog
      delete fieldsToValidate.errorLog
      let fieldNames = Object.keys(fieldsToValidate)
      for (let i = 0, len = fieldNames.length; i < len; i++) {
        let fieldName = fieldNames[i]
        if (this.$objectUtil.isNull(plan[fieldName])) {
          this.$toastUtil.showMessage(`${fieldName}为空！`, 'error')
          return
        }
      }
      if (scheduledDuration <= 0) {
        this.$toastUtil.showMessage('圈次预计结束时间早于圈次预计开始时间', 'error')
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
      if (!this.currentPlan.scheduledStartTime || !this.currentPlan.scheduledEndTime) {
        this.currentPlan.scheduledDuration = 0
        return
      }
      let timeEnd = new Date(this.currentPlan.scheduledEndTime).getTime()
      let timeStart = new Date(this.currentPlan.scheduledStartTime).getTime()
      this.currentPlan.scheduledDuration = ((timeEnd - timeStart) / 60000).toFixed(2)
    },
    addErrorLog () {
      this.$set(this.systemLogTemp, this.$fun.getUUID(), {
        type: null,
        description: null
      })
    },
    removeErrorLog (key) {
      /* 如果当前数据是最后一个 */
      if (Object.keys(this.systemLogTemp).length === 1) {
        // 清空数据并直接返回
        this.initSystemLogTemp()
        return
      }

      this.$delete(this.systemLogTemp, key)
    },
    initSystemLogTemp () {
      this.systemLogTemp = {
        '53e87ace-6d36-44d1-bf44-f7e560b7a6de': {
          type: null,
          description: null
        }
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.edit-dialog {
  /deep/ .el-dialog__body {
    height: 60vh;

    .el-tabs__content {
      height: 52vh !important;
      overflow-y: scroll;

      &::-webkit-scrollbar {
        display: block !important;
      }
    }
  }

  /* 分系统异常填写 */
  /deep/ .error-log-container {
    display: flex;
    flex-direction: column;

    .error-log-item {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      margin-bottom: 10px;

      &:last-of-type {
        margin-bottom: 0;
      }

      /* 分系统选择 */
      .system-type-select {
        input {
          width: 165px;
        }
      }

      /* 分系统日志输入 */
      .error-log-input {
        margin-left: 10px;
        width: 40%;
      }

      /* 操作图标 */
      .operate-icon {
        font-size: 30px;
        margin-left: 6px;
      }
    }
  }

  /* 值班日志textarea */
  .duty-log-textarea {
    width: 66%;
  }
}
</style>
