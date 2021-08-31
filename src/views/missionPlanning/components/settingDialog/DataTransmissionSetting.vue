<!-- 数传任务的设置界面 -->
<template>
  <el-dialog
    width="30%"
    title="数传任务设置"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :visible.sync="isVisible"
    :custom-class="'main-dialog'">
    <div class="dialog-body"
         v-loading="isLoading" element-loading-text="数据加载中，请稍后...">
      <div class="plan-select">
        <u-table
          ref="planTable"
          :height="getTableHeight" :border="false"
          fit highlight-current-row beautifyTable
          :row-class-name="markSelectedPlan">
          <u-table-column align="center" type="index" label="序号" width="50"/>
          <u-table-column align="center" label="代号" prop="code" width="90"/>
          <u-table-column align="center" label="所属卫星" prop="satellite.cnName" width="80"/>
          <u-table-column align="center" label="站点" prop="stationInfo.name" width="70"/>
          <u-table-column align="center" label="计划开始" prop="scheduledStartTime" width="95"/>
          <u-table-column align="center" label="计划结束" prop="scheduledEndTime" width="95"/>
          <u-table-column align="center" label="计划时长" prop="scheduledDuration" width="80"/>
          <u-table-column align="center" label="值班人" width="65">
            <template slot-scope="scope">
              <el-tooltip
                v-if="scope.row.caretakerUser"
                :content="'手机号:'+scope.row.caretakerUser.mobile"
                placement="bottom">
                <el-tag v-text="scope.row.caretakerUser.nickname"/>
              </el-tooltip>
              <span v-else style="color: gray" v-text="'暂未设定'"/>
            </template>
          </u-table-column>
          <u-table-column align="center" label="选择" width="100">
            <template slot-scope="scope">
              <el-button type="primary" @click="onPlanSelected(scope.row)">选择</el-button>
            </template>
          </u-table-column>
        </u-table>
      </div>

      <!-- 任务模板选择 -->
      <div class="template-select">
        <!-- 模板指令配置设定 -->
        <el-form>
          <el-form-item>
            <el-row>
              <el-col :span="5">数传时间</el-col>
              <el-col :span="9.5">
                <el-date-picker
                  v-model="setting.taskStartTime"
                  type="datetime" placeholder="开始时间"
                  value-format="yyyy-MM-dd HH:mm:ss"/>
              </el-col>
              <el-col :span="9.5">
                <el-date-picker
                  v-model="setting.taskEndTime"
                  type="datetime" placeholder="结束时间"
                  value-format="yyyy-MM-dd HH:mm:ss"/>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item>
            <el-row>
              <el-col :span="5">任务模板</el-col>
              <el-col :span="19">
                <el-select
                  v-model="template.id"
                  placeholder="请选择任务模板"
                  @change="onTemplateChange">
                  <el-option v-for="item in template.options"
                             :key="item.id" :label="item.name" :value="item.id"/>
                </el-select>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item>
            <el-row>
              <el-col :span="5">任务时间</el-col>
              <el-col :span="5">
                <el-select v-model="template.timeType" :width="150">
                  <el-option key="timeType1" :label="'任务时长'" :value="1"/>
                  <el-option key="timeType2" :label="'结束时间'" :value="2"/>
                </el-select>
              </el-col>
              <el-col :span="7">
                <el-date-picker
                  v-model="template.startTime"
                  type="datetime" placeholder="开始时间"
                  value-format="yyyy-MM-dd HH:mm:ss"/>
              </el-col>
              <el-col :span="7">
                <el-date-picker
                  v-if="template.timeType===2"
                  v-model="template.endTime"
                  type="datetime" placeholder="结束时间"
                  value-format="yyyy-MM-dd HH:mm:ss"/>
                <el-input
                  v-if="template.timeType===1"
                  v-model="template.timeDuration"
                  type="text" placeholder="任务时长(秒)" prefix-icon="el-icon-time"/>
              </el-col>
            </el-row>
          </el-form-item>
        </el-form>
        <!-- 模板指令详情设定 -->
        <TemplateDisplay
          v-if="template.detail"
          ref="templateDisplay"
          :template-detail="template.detail"/>
      </div>
    </div>
    <span slot="footer">
      <el-button @click="isVisible = false">取 消</el-button>
      <el-button type="primary" @click="onConfirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import threadUtil from 'utils/threadUtil'
import enums from 'views/missionPlanning/enums/enums'
import TemplateDisplay from './TemplateDisplay'
import TaskPlanModel from 'api/sat-task/TaskPlanModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  components: {
    TemplateDisplay
  },
  data () {
    return {
      isVisible: false,
      isLoading: false,
      taskRow: null, // 当前设置对应的数传任务的uuid
      table: {
        data: []
      },
      template: {
        id: null, // 当前选择的模板id
        detail: {}, // 当前选择的模板详情
        options: [], // 模板的可选项
        timeType: 1, // 模板时间类型 1-任务时长 2-结束时间
        startTime: null, // 任务开始时间
        endTime: null, // 任务结束时间
        timeDuration: null // 任务时长
      },
      setting: {
        taskRow: null,
        taskStartTime: null,
        taskEndTime: null,
        telemetryPlanId: null,
        template: null,
        templateUserOptions: {}
      }
    }
  },
  mounted () {
    this.$EventBus.$on('showDataTransmissionSetting', async (taskRow) => {
      this.isLoading = true
      let tempTaskRow = this.$objectUtil.deepClone(taskRow)
      this.setting.taskRow = tempTaskRow
      /* 默认任务开始时间为数传任务的预计开始时间 */
      this.template.startTime = tempTaskRow.startTime

      await this.showDataTransmissionSetting(tempTaskRow)
      /* 已有设置恢复 */
      if (tempTaskRow.settings) {
        await this.recoverySetting(tempTaskRow.settings)
      }
      this.isLoading = false
    })
  },
  methods: {
    async showDataTransmissionSetting (taskRow) {
      this.isVisible = true
      this.setting.taskStartTime = taskRow.startTime
      this.setting.taskEndTime = taskRow.endTime
      await this.initPlanTable(taskRow)
      await this.initInstructionTemplates()
    },
    async initPlanTable (taskRow) {
      let promise = await TaskPlanModel.getPlansByCondition(
        this.satellite.id, enums.taskType.TELEMETRY_PLAN.value, this.$dateUtil.formatByDefault(new Date()), taskRow.startTime)
      this.table.data = promise.data.info
      try {
        this.$refs.planTable.reloadData(this.table.data)
      } catch (e) {
      }
    },
    async initInstructionTemplates () {
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.satellite.id, enums.templateType.DATA_TRANSMISSION_TEMPLATE.value)
      this.template.options = promise.data.info
      /* 默认展示第一个模板 */
      const defaultOption = this.template.options[0]
      this.template.id = defaultOption.id
      this.template.detail = defaultOption
    },
    onTemplateChange () {
      if (!this.template.id) {
        return
      }
      this.template.detail = this.template.options.find(item => item.id === this.template.id)
    },
    onConfirm () {
      let tempTemplate = this.$objectUtil.deepClone(this.template)
      let {
        id,
        timeType,
        startTime,
        endTime,
        timeDuration
      } = tempTemplate
      /* 校验指令模板 */
      if (!id) {
        this.$toastUtil.showErrorMessage('未选择任务指令模板！')
        return
      }
      /* 若用户选的是 任务开始时间+任务时长 */
      if (timeType === 1 && (!startTime || !timeDuration)) {
        this.$toastUtil.showErrorMessage('开始时间/任务时长，未输入完全！')
        return
      } else {
        tempTemplate.endTime = this.$dateUtil.formatByDefault(
          new Date(new Date(startTime).getTime() + timeDuration * 1000)
        )
      }
      /* 若用户选的是 任务开始时间+任务结束时间 */
      if (timeType === 2 && (!startTime || !endTime)) {
        this.$toastUtil.showErrorMessage('开始时间/结束时间，未输入完全！')
        return
      }

      /* 获取用户模板的选项 */
      this.setting.template = tempTemplate
      this.setting.templateUserOptions = this.$objectUtil.deepClone(this.$refs.templateDisplay.getUserOptions())
      /* 校验用户指令模板选项是否填写完全 */

      /* 校验用户是否选择圈次 */
      if (!this.setting.telemetryPlanId) {
        this.$toastUtil.showErrorMessage('未选择数传对应测控圈次！')
        return
      }
      /* 将用户设置发送到可见性分析结果列表 */
      this.$EventBus.$emit('onDataTransmissionSettingConfirmed', this.$objectUtil.deepClone(this.setting))
      /* 隐藏窗体 */
      this.isVisible = false
    },
    onPlanSelected (planRow) {
      this.table.data.forEach(item => {
        item.currentSelected = false
      })
      let plan = this.table.data.find(item => item.id === planRow.id)
      this.$set(plan, 'currentSelected', true)
      this.setting.telemetryPlanId = plan.id
      this.$refs.planTable.doLayout(true)
    },
    markSelectedPlan (data) {
      let row = data.row
      if (row.currentSelected) {
        return 'selected-telemetry-plan'
      }
      return ''
    },
    async recoverySetting (settings) {
      let tempSettings = this.$objectUtil.deepClone(settings)
      this.setting = tempSettings
      let {
        telemetryPlanId,
        template,
        templateUserOptions
      } = tempSettings
      /* 恢复已选测控圈次 */
      let plan = this.table.data.find(item => item.id === telemetryPlanId)
      this.$set(plan, 'currentSelected', true)
      /* 恢复指令模板 */
      this.$set(this, 'template', template)
      while (!this.$refs.templateDisplay) {
        await threadUtil.sleep(100)
      }
      this.$refs.templateDisplay.setUserOptions(templateUserOptions)
      /* show result message */
      this.$toastUtil.showSuccessMessage('数传任务设置已恢复！')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    }),
    getTableHeight () {
      let containerDom = document.getElementsByClassName('plan-select')
      if (!containerDom.length) {
        return 500
      }
      return containerDom[0].offsetHegiht
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .main-dialog {
  width: 1500px !important;
  margin-top: 10vh !important;
  height: 80vh !important;

  .dialog-body {
    display: flex;
    height: 62vh;
  }

  .plan-select {
    width: 730px;
  }

  .template-select {
    width: 720px;
    height: 100%;
    margin-left: 10px;
    overflow: scroll;

    .el-form-item {
      margin-bottom: 4px !important;
    }
  }

  .selected-telemetry-plan {
    background: #f4bebe !important;
  }
}
</style>
