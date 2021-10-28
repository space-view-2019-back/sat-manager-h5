<template>
  <el-dialog
    class="edit-dialog"
    :title="`${modeMap[mode]}任务`"
    :visible.sync="visible"
    append-to-body
    :close-on-click-modal="false">
    <el-tabs v-model="activeTabName">
      <el-tab-pane label="任务管理" name="1">
        <el-form label-position="right" label-width="120px" :model="currentTask" style='width: 100%; margin-left:50px;'>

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
          <el-form-item label="侧摆角" required>
            <el-input v-model="currentTask.rollAngle"/>
          </el-form-item>
          <el-form-item label="俯仰" required>
            <el-input v-model="currentTask.pitchAngle"/>
          </el-form-item>
          <el-form-item label="偏航" required>
            <el-input v-model="currentTask.headingAngle"/>
          </el-form-item>

          <el-form-item label="指定测控圈次" required>
            <el-switch v-model="currentTask.isNeedTelemetryPlan"/>
          </el-form-item>

          <el-form-item v-if="!!currentTask.isNeedTelemetryPlan" label="测控圈次" required>
            <el-link
              type="primary"
              @click.stop="openPlanSelectPage">
              {{
                `${currentTask.telemetryPlan ? currentTask.telemetryPlan.code + ' ' + currentTask.telemetryPlan.station : '圈次选择'}`
              }}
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
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="onConfirm">确定</el-button>
    </span>

    <PlanSelectPage
      ref="PlanSelectPage"
      :missionType="1"
      :satelliteId="satellite && Number(satellite.id)"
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
// import ImagingTaskModel from 'api/sat-task/ImagingTaskModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  name: 'taskDialog',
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
          { value: '1', label: '周期性任务 ' },
          { value: '2', label: '一次性任务 ' },
          { value: '3', label: '应急任务 ' }
        ]
      },
      currentTask: {},
      isShowButton: true,
      planRow: null
    }
  },
  watch: {
    currentTask: {
      deep: true,
      handler (newData) {
        this.currentTask = newData
      }
    }
  },
  mounted () {
    this.$EventBus.$on('imagingTaskEditDialog', async (row) => {
      this.mode = 'create'
      console.log(row)
      const { startTime, endTime } = row
      this.currentTask = {}
      this.planRow = row
      this.currentTask.scheduledStartTime = startTime
      this.currentTask.scheduledEndTime = endTime
      if (row.params) {
        const { params: { rollAngle = 0 } } = row
        this.currentTask.rollAngle = rollAngle
      }
      // this.$set(this.currentTask)
      // this.currentTask.rollAngle = rollAngle , rollAngle, pitchAngle ,headingAngle
      // this.currentTask.pitchAngle = pitchAngle
      // this.currentTask.headingAngle = headingAngle
      this.isShowButton = false
      this.visible = true
      await this.getSatelliteOptions()
      await this.getInstructionTemplates()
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
      this.currentTask.templateDetail = this.option.templates.find(item => item.id === templateId)
    },
    async createTask () {
      let {
        id,
        scheduledStartTime,
        scheduledEndTime,
        telemetryPlan,
        isNeedInstruction,
        templateId,
        description,
        actualStartTime,
        actualEndTime,
        rollAngle,
        headingAngle = 0,
        pitchAngle = 0,
        type = []
      } = this.currentTask
      if (!rollAngle) {
        this.$message.warning('必须设置侧摆角!')
        return
      }
      let params = {
        id: id,
        satelliteId: this.satellite.id,
        scheduledStartTime,
        scheduledEndTime,
        telemetryPlanId: telemetryPlan ? telemetryPlan.id : null,
        isNeedInstruction,
        templateId,
        templateOptions: templateId ? this.$refs.templateDisplay.getUserOptions() : null,
        description,
        actualStartTime,
        actualEndTime,
        rollAngle,
        headingAngle,
        pitchAngle,
        type: type.join(',')
      }
      this.$emit('setTaskInfo', { params, planRow: this.planRow })
      this.visible = false
    },
    onConfirm () {
      this.createTask()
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
      this.currentTask.telemetryPlan = plan
      this.$toastUtil.showMessage('测控圈次变更成功！', 'success')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    })
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.edit-dialog {
  /deep/ .el-dialog {
    z-index: 3333;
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
