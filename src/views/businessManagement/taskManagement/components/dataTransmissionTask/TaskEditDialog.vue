<template>
  <el-dialog
    class="edit-dialog"
    :title="`${modeMap[mode]}任务`"
    :visible.sync="visible"
  >
    <el-tabs v-model="activeTabName">
      <el-tab-pane label="任务管理" name="1">
        <el-form
          label-position="right"
          label-width="140px"
          style="width: 100%; margin-left:40px;"
        >
          <el-form-item label="卫星型号" required>
            <el-select
              :value="this.satellite.id"
              placeholder="请选择卫星型号"
              disabled
            >
              <el-option
                v-for="item in option.satellites"
                :key="item.id"
                :label="item.cnName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="地面站" required>
            <el-select v-model="currentTask.targetId">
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
              type="datetime"
              v-model="currentTask.scheduledStartTime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="预计结束时间" required>
            <el-date-picker
              type="datetime"
              v-model="currentTask.scheduledEndTime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item v-if="mode === 'update'" label="实际开始时间" required>
            <el-date-picker
              type="datetime"
              v-model="currentTask.actualStartTime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item v-if="mode === 'update'" label="实际结束时间" required>
            <el-date-picker
              type="datetime"
              v-model="currentTask.actualEndTime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </el-form-item>

          <el-form-item label="最低仰角(°)" required>
            <el-input type="text" v-model="currentTask.minElevation"/>
          </el-form-item>

          <el-form-item label="最高仰角(°)" required>
            <el-input type="text" v-model="currentTask.maxElevation"/>
          </el-form-item>

          <el-form-item label="任务描述" required>
            <el-input
              type="textarea"
              :autosize="{ minRows: 3, maxRows: 3 }"
              placeholder="请输入任务描述"
              v-model="currentTask.description"
            />
          </el-form-item>
          
          <el-form-item label="数传码速率(Mbps)" required>
            <el-select 
              filterable
              allow-create
              default-first-option
              placeholder="请输入数值"
              v-model="currentTask.codeRate"
            >
              <el-option
                v-for="item in option.codeRates"
                :key="item.id"
                :label="item.label"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="指定测控圈次" required>
            <el-switch v-model="currentTask.isNeedTelemetryPlan" @change="onNeedTelemetryPlanChange"/>
          </el-form-item>

          <el-form-item
            v-if="!!currentTask.isNeedTelemetryPlan"
            label="测控圈次"
            required
          >
            <el-link type="primary" @click.stop="openPlanSelectPage">
              {{ `${currentTask.telemetryPlan ? currentTask.telemetryPlan.code : '圈次选择'}` }}
            </el-link>
          </el-form-item>

          <el-form-item
            v-if="currentTask.isNeedTelemetryPlan"
            label="指定指令模板"
            required
          >
            <el-switch v-model="currentTask.isNeedInstruction" @change="onNeedInstructionChange"/>
          </el-form-item>

          <el-form-item
            v-if="currentTask.isNeedInstruction"
            label="指令模板"
            required
          >
            <el-select
              v-model="currentTask.templateId"
              placeholder="请选择任务模板"
              @change="onTemplateChange"
            >
              <el-option
                v-for="item in option.templates"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <TemplateDisplay
            ref="templateDisplay"
            v-if="currentTask.isNeedInstruction"
            :template-detail="currentTask.templateDetail"
          />
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="值班日志" name="2">
        <el-form
          label-position="right"
          label-width="120px"
          style="width: 100%; margin-left: 40px"
        >
          <el-form-item label="值班日志">
            <el-input
              class="tab-journal"
               multiple
              type="textarea"
              :rows="8"
              placeholder="请输入内容"
              v-model="currentTask.dutyLog"
            >
            </el-input>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <!-- footer部分 -->
    <span slot="footer" class="dialog-footer">
      <el-popconfirm
        v-if="mode === 'update'"
        title="是否确认删除当前任务？"
        confirm-button-text="确认"
        cancel-button-text="取消"
        icon="el-icon-info"
        icon-color="red"
        @confirm="removeCurrentTask"
      >
        <el-button
          type="danger"
          style="float: left"
          v-if="isShowButton"
          slot="reference"
        >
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
      @onPlanSelected="onPlanSelected"
    />
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import enums from '../../enums/enums'

import PlanSelectPage from 'components/PlanSelectPage'
import TemplateDisplay from 'views/missionPlanning/components/settingDialog/TemplateDisplay'

import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import SatelliteStationModel from 'api/sat-satellite/SatelliteStationModel'
import DataTransmissionTaskModel from 'api/sat-task/DataTransmissionTaskModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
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
        codeRates: []
      },
      currentTask: {},
      isShowButton: true
    }
  },
  mounted () {
    this.getSatelliteOptions()
    this.getStationOptions()
    this.$EventBus.$on('showDataTransmissionTaskEditDialog', async (task) => {
      await this.getInstructionTemplates()
      this.option.codeRates = this.satellite.codeRateConfig && JSON.parse(this.satellite.codeRateConfig)
      this.mode = 'create'
      this.currentTask = {
        satelliteId: this.satellite.id
      }
      if (task) {
        this.mode = 'update'
        let tempTask = this.$objectUtil.deepClone(task)
        this.$set(this, 'currentTask', tempTask)
        let codeRate = this.currentTask.codeRate?.toFixed(2)
        this.$set(this.currentTask, 'codeRate', codeRate)
        /* 恢复设置 */
        if (tempTask.stationId) {
          this.currentTask.targetId = tempTask.stationId
        }
        if (tempTask.telemetryPlan) {
          this.$set(this.currentTask, 'isNeedTelemetryPlan', true)
          this.$set(this.currentTask, 'telemetryPlan', tempTask.telemetryPlan)
          if (tempTask.telemetryPlanId) {
            this.$set(this.currentTask, 'isNeedInstruction', true)
            this.$set(this.currentTask, 'templateId', tempTask.instructionTemplateId)
            this.onTemplateChange()
            this.$nextTick(() => {
              let templateOptions = JSON.parse(
                this.currentTask.instructionConfig || '{}'
              )
              this.currentTask.templateOptions = templateOptions
              this.$refs.templateDisplay.setUserOptions(templateOptions)
            })
          }
        }
        this.isShowButton = true
      } else {
        this.isShowButton = false
      }
      this.visible = true
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('showDataTransmissionTaskEditDialog')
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
        satelliteOptions = satelliteOptions.concat(
          constellationData[constellation]
        )
      })
      this.option.satellites = satelliteOptions
    },
    /**
     * 获取指令模板
     */
    async getInstructionTemplates () {
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.satellite.id,
        enums.templateType.DATA_TRANSMISSION_TEMPLATE.value
      )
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
     * 是否指定指令模板
     */
    onNeedInstructionChange () {
      let {
        isNeedInstruction
      } = this.currentTask
      /* 若无需测控圈次，清空圈次和指令模板信息 */
      if (!isNeedInstruction) {
        this.currentTask.templateId = null
        this.currentTask.templateOptions = null
      }
    },
    /**
     * 获取数传可用地面站
     */
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(
        this.satellite.id,
        '数传'
      )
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
      let templateDetail = this.option.templates.find(item => item.id === templateId)
      this.$set(this.currentTask, 'templateDetail', templateDetail)
    },
    /**
     * 删除数传任务
     */
    async removeCurrentTask () {
      let promise = await DataTransmissionTaskModel.delete(this.currentTask.id)
      if (promise.data.status) {
        this.$toastUtil.showMessage('数传任务删除成功！', 'success')
        this.visible = false
        this.refreshDataTransmissionTaskTable()
      }
    },
    async saveOrUpdateTask () {
      let {
        telemetryPlan,
        templateId,
        targetId,
      } = this.currentTask
      this.currentTask.satelliteId = this.satellite.id
      this.currentTask.telemetryPlanId = telemetryPlan?.id
      this.currentTask.stationId = targetId
      this.currentTask.codeRate = parseFloat(this.currentTask.codeRate).toFixed(2)
      if(this.currentTask.codeRate === 'NaN') {
        this.$message.warning('码速率仅支持数值')
        this.currentTask.codeRate = null
        return
      }
      let task = {
        isNeedInstruction: this.currentTask.isNeedInstruction,
        dataTransmissionTask: this.currentTask,
        instructionTemplate: this.currentTask.templateDetail,
        templateOptions: templateId ? this.$refs.templateDisplay.getUserOptions() : {}
      }
      let promise
      if (this.mode === 'create') {
        promise = await DataTransmissionTaskModel.saveBatch([task])
      } else {
        promise = await DataTransmissionTaskModel.update(task)
      }
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage(
          `数传任务${this.modeMap[this.mode]}成功`
        )
        this.refreshDataTransmissionTaskTable()
        this.visible = false
      }
    },
    onConfirm () {
      this.saveOrUpdateTask()
    },
    refreshDataTransmissionTaskTable () {
      this.$EventBus.$emit('refreshDataTransmissionTaskTable')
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
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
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

      input,
      textarea {
        width: 250px;
      }

      .el-form {
        width: 95% !important;
      }

      .el-collapse {
        input {
          width: 97%;
        }
      }
      .tab-journal {
        width: 400px;
        textarea {
          width: 100%;
        }
      }
    }
  }
}
</style>
