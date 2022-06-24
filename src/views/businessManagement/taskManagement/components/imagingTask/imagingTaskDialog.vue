<template>
  <el-dialog
    class="edit-dialog"
    :title="`${modeMap[mode]}任务`"
    :visible.sync="visible"
    :close-on-click-modal="false">
    <el-tabs v-model="activeTabName">
      <el-tab-pane label="任务管理" name="1">
        <el-form label-position="right" label-width="120px" style='width: 100%; margin-left:50px;'>

          <el-form-item label="卫星型号" required>
            <el-select
              :value="this.satellite.id"
              disabled
              placeholder="请选择卫星型号">
              <el-option
                v-for="item in option.satellites"
                :key="item.id"
                :label="item.cnName"
                :value="item.id"/>
            </el-select>
          </el-form-item>
          <el-form-item label="任务类型" required>
            <el-select
              v-model="currentTask.type"
              multiple
              placeholder="任务类型">
              <el-option
                v-for="item in option.type"
                :key="item.value"
                :label="item.label"
                :value="item.value"/>
            </el-select>
          </el-form-item>
          <el-form-item label="预计开始时间" required>
            <el-date-picker
              v-model="currentTask.scheduledStartTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>

          <el-form-item label="预计结束时间" required>
            <el-date-picker
              v-model="currentTask.scheduledEndTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>
          <el-form-item label="侧摆角" required>
            <el-input v-model="currentTask.rollAngle"/>
          </el-form-item>
          <el-form-item label="俯仰">
            <el-input v-model="currentTask.pitchAngle"/>
          </el-form-item>
          <el-form-item label="偏航">
            <el-input v-model="currentTask.headingAngle"/>
          </el-form-item>
          <el-form-item v-if="mode==='update'" label="实际开始时间" required>
            <el-date-picker
              v-model="currentTask.actualStartTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>

          <el-form-item v-if="mode==='update'" label="实际结束时间" required>
            <el-date-picker
              v-model="currentTask.actualEndTime"
              placeholder="选择日期时间"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"/>
          </el-form-item>

          <el-form-item label="任务描述" required>
            <el-input
              v-model="currentTask.description"
              :autosize="{ minRows: 3, maxRows: 3}"
              placeholder="请输入任务描述"
              type="textarea"/>
          </el-form-item>

          <el-form-item label="指定测控圈次" required>
            <el-switch v-model="currentTask.isNeedTelemetryPlan" @change="onNeedTelemetryPlanChange"/>
          </el-form-item>

          <el-form-item v-if="!!currentTask.isNeedTelemetryPlan" label="测控圈次" required>
            <el-link
              type="primary"
              @click.stop="openPlanSelectPage">
              {{ getTelemetryPlanDescription(currentTask) }}
            </el-link>
          </el-form-item>

          <el-form-item v-if="currentTask.isNeedTelemetryPlan" label="指定指令模板" required>
            <el-switch v-model="currentTask.isNeedInstruction"/>
          </el-form-item>

          <el-form-item v-if="currentTask.isNeedInstruction" label="指令模板" required>
            <el-select
              v-model="currentTask.templateId"
              placeholder="请选择任务模板"
              @change="onTemplateChange">
              <el-option
                v-for="item in option.templates"
                :key="item.id"
                :label="item.name"
                :value="item.id"/>
            </el-select>
          </el-form-item>

          <TemplateDisplay
            v-if="currentTask.isNeedInstruction && currentTask.templateDetail"
            ref="templateDisplay"
            :template-detail="currentTask.templateDetail"/>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <!-- footer部分 -->
    <span
      slot="footer"
      class="dialog-footer">
      <el-popconfirm
        title="是否确认删除当前任务？"
        confirm-button-text='确认'
        cancel-button-text='取消'
        icon="el-icon-info"
        icon-color="red"
        @confirm="removeCurrentTask">
        <el-button
          type="danger"
          v-if="isShowButton"
          style="float: left"
          slot="reference">
          删除任务
        </el-button>
      </el-popconfirm>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="onConfirm">确定</el-button>
    </span>

    <plan-select-page
      ref="PlanSelectPage"
      :missionType="1"
      :satelliteId="satellite && Number(satellite.id)"
      :can-select-passed="false"
      @onPlanSelected="onPlanSelected"/>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import enums from '../../enums/enums'

import PlanSelectPage from 'components/PlanSelectPage'
import TemplateDisplay from 'views/missionPlanning/components/settingDialog/TemplateDisplay'

import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'
import ImagingTaskModel from 'api/sat-task/ImagingTaskModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import { cloneDeep } from 'lodash'

export default {
  name: 'imagingTaskDialog',
  components: {
    PlanSelectPage,
    TemplateDisplay
  },
  data () {
    return {
      visible: false,
      mode: 'create',
      activeTabName: '1',
      modeMap: {
        create: '创建',
        update: '编辑'
      },
      option: {
        satellites: [],
        templates: [],
        stations: [],
        type: [
          {
            value: '1',
            label: '周期性任务 '
          },
          {
            value: '2',
            label: '一次性任务 '
          },
          {
            value: '3',
            label: '应急任务 '
          }
        ]
      },
      currentTask: {},
      isShowButton: true
    }
  },
  mounted () {
    this.$EventBus.$on('imagingTaskEditDialog', async (row) => {
      await this.getInstructionTemplates()
      this.mode = 'create'
      if (row) {
        this.mode = 'update'
        const tempTask = cloneDeep(row)
        this.$set(this, 'currentTask', tempTask)
        /* 恢复设置 */
        if (tempTask.stationId) {
          this.currentTask.targetId = tempTask.stationId
        }
        if (tempTask.type) {
          this.$set(this.currentTask, 'type', tempTask.type.split(','))
        }
        if (tempTask.telemetryPlan) {
          this.$set(this.currentTask, 'isNeedTelemetryPlan', true)
          this.$set(this.currentTask, 'telemetryPlan', tempTask.telemetryPlan)
          if (tempTask.telemetryPlanId) {
            this.$set(this.currentTask, 'isNeedInstruction', true)
            this.$set(this.currentTask, 'templateId', tempTask.templateId)
            await this.onTemplateChange()
            this.$nextTick(() => {
              let templateOptions = JSON.parse(this.currentTask.templateConfig || {})
              this.currentTask.templateOptions = templateOptions
              setTimeout(() => {
                if (templateOptions) this.$refs.templateDisplay.setUserOptions(templateOptions)
              }, 1000)
            })
          }
        }
        this.isShowButton = true
      } else {
        this.currentTask = {}
        this.isShowButton = false
      }

      if (!this.currentTask.type) {
        this.$set(this.currentTask, 'type', ['2'])
      }

      this.visible = true
      await this.getSatelliteOptions()
      await this.getStationOptions()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('imagingTaskEditDialog')
  },
  methods: {
    /**
     * 获取所有卫星
     */
    async getSatelliteOptions () {
      let promise = await SatelliteModel.querySatelliteGroup()
      let constellationData = promise.data.info
      let satelliteOptions = []
      Object.keys(constellationData).forEach(constellation => {
        satelliteOptions = satelliteOptions.concat(constellationData[constellation])
      })
      this.option.satellites = satelliteOptions
    },
    /**
     * 获取指令模板
     */
    async getInstructionTemplates () {
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.satellite.id, enums.templateType.IMAGING_TEMPLATE.value)
      this.option.templates = promise.data.info
    },
    /**
     * 是否指定测控圈次
     */
    onNeedTelemetryPlanChange () {
      let {
        isNeedTelemetryPlan
      } = this.currentTask
      /* 若无需测控圈次，清空圈次和指令模板信息 */
      if (!isNeedTelemetryPlan) {
        this.currentTask.telemetryPlanId = null
        this.currentTask.telemetryPlan = null
        this.currentTask.templateId = null
        this.currentTask.templateOptions = null
        this.$set(this.currentTask, 'isNeedInstruction', false)
      }
    },
    /**
     * 获取数传可用地面站
     */
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, '数传')
      this.option.stations = promise.data.info
    },
    /**
     * 指令模板切换时触发
     */
    onTemplateChange () {
      let templateId = this.currentTask.templateId
      if (!templateId) {
        return
      }
      const templateDetail = this.option.templates.find(item => item.id === templateId)
      this.$set(this.currentTask, 'templateDetail', templateDetail)
    },
    /**
     * 删除数传任务
     */
    async removeCurrentTask () {
      let promise = await ImagingTaskModel.delete(this.currentTask.id)
      if (promise.data.status) {
        this.$toastUtil.showMessage('数传任务删除成功！', 'success')
        this.visible = false
        this.refreshDataTransmissionTaskTable()
      }
    },
    async createTask () {
      let {
        type = [],
        telemetryPlan,
        templateId,
        templateDetail
      } = this.currentTask
      const templateOptions = templateId && templateDetail ? this.$refs.templateDisplay.getUserOptions() : {}

      let taskTemp = this.$objectUtil.deepClone(this.currentTask)
      delete this.currentTask.templateDetail
      taskTemp.type = type.join(',')
      taskTemp.satelliteId = this.satellite.id
      taskTemp.telemetryPlanId = telemetryPlan?.id
      let params = {
        isNeedInstruction: taskTemp.isNeedInstruction,
        imagingTask: taskTemp,
        instructionTemplate: taskTemp.templateDetail,
        templateOptions: templateOptions
      }

      let promise = await ImagingTaskModel.saveBatch([params])
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage(`成像任务${this.modeMap[this.mode]}成功`)
        this.refreshDataTransmissionTaskTable()
        this.visible = false
      }
    },
    onConfirm () {
      if (this.mode === 'create') {
        this.createTask()
      } else {
        this.updateTask()
      }
    },
    async updateTask () {
      let {
        telemetryPlan,
        templateId,
        type = [],
        templateDetail
      } = this.currentTask
      const templateOptions = templateId && templateDetail ? this.$refs.templateDisplay.getUserOptions() : {}

      let taskTemp = this.$objectUtil.deepClone(this.currentTask)
      delete this.currentTask.templateDetail
      taskTemp.type = type.join(',')
      taskTemp.telemetryPlanId = telemetryPlan?.id
      taskTemp.satelliteId = this.satellite.id
      let params = {
        isNeedInstruction: taskTemp.isNeedInstruction,
        imagingTask: taskTemp,
        instructionTemplate: taskTemp.templateDetail,
        templateOptions: templateOptions
      }

      let promise = await ImagingTaskModel.update(params)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage(`成像任务${this.modeMap[this.mode]}成功`)
        this.refreshDataTransmissionTaskTable()
        this.visible = false
      }
    },
    refreshDataTransmissionTaskTable () {
      this.$emit('getPageData')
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
    openPlanSelectPage () {
      this.$refs.PlanSelectPage.openPlanSelectPage()
    },
    onPlanSelected (plan) {
      this.$set(this.currentTask, 'telemetryPlan', plan)
      this.$toastUtil.showMessage('测控圈次变更成功！', 'success')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite
    }),
    getTelemetryPlanDescription () {
      return (task) => {
        let desc = '圈次选择'
        if (task.telemetryPlan) {
          desc = task.telemetryPlan.code
          if (task.telemetryPlan.receiveStation) {
            desc = desc + '_' + task.telemetryPlan.receiveStation.name
          }
        }
        return desc
      }
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.edit-dialog {
  /deep/ .el-dialog {
    width: 1050px !important;
  }

  /deep/ .el-dialog__body {
    height: 60vh;

    .el-tabs__content {
      height: 52vh;
      overflow-y: scroll;

      &::-webkit-scrollbar {
        display: block !important;
      }

      input, textarea {
        width: 250px !important;;
      }

      .el-form {
        width: 95% !important;
      }

      .el-collapse {
        input {
          width: 97% !important;
        }
      }
    }
  }
}
</style>
