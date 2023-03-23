<!-- 数传任务的设置界面 -->
<template>
  <el-dialog
    width="1600px"
    top="10vh"
    title="数传任务设置"
    :close-on-click-modal="false"
    :visible.sync="isVisible"
    :custom-class="'main-dialog'"
    append-to-body>
    <div
      class="dialog-body"
      v-loading="isLoading"
      element-loading-text="数据加载中，请稍后...">
      <div class="plan-select">
        <u-table
          ref="planTable"
          :height="getTableHeight" :border="false"
          fit highlight-current-row beautifyTable
          :row-class-name="markSelectedPlan">
          <u-table-column align="center" type="index" label="序号" width="50"/>
          <u-table-column align="center" label="代号" prop="code" min-width="90"/>
          <u-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="80"/>
          <u-table-column align="center" label="站点" prop="receiveStation.name" min-width="110"/>
          <u-table-column align="center" label="计划开始" prop="scheduledStartTime" width="95"/>
          <u-table-column align="center" label="计划结束" prop="scheduledEndTime" width="95"/>
          <u-table-column align="center" label="值班人" min-width="80">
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
          <u-table-column align="center" label="选择" min-width="100">
            <template slot-scope="scope">
              <el-button
                type="primary"
                @click="onPlanSelected(scope.row)">
                选择
              </el-button>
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
              <el-col :span="4">数传时间</el-col>
              <el-col :span="9.5">
                <el-date-picker
                  v-model="setting.taskRow.startTime"
                  type="datetime"
                  placeholder="开始时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
              </el-col>
              <el-col :span="10.5">
                <el-date-picker
                  v-model="setting.taskRow.endTime"
                  type="datetime"
                  placeholder="结束时间"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
              </el-col>
            </el-row>
          </el-form-item>

          <el-form-item>
            <el-row>
              <el-col :span="4">任务模板</el-col>
              <el-col :span="20">
                <el-select
                  v-model="template.id"
                  placeholder="请选择任务模板"
                  @change="onTemplateChange">
                  <el-option
                    v-for="item in template.options"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-col>
            </el-row>
          </el-form-item>
          <el-form-item>
            <el-row>
              <el-col :span="4">数传码速率(Mbps)</el-col>
              <el-col :span="20">
                <el-select
                  filterable
                  allow-create
                  default-first-option
                  v-model="template.codeRate"
                >
                  <el-option
                    v-for="item in codeRates"
                    :key="item.id"
                    :label="item.label"
                    :value="item.id"
                  />
                </el-select>
              </el-col>
            </el-row>
          </el-form-item>
        </el-form>

        <!-- 模板指令详情设定 -->
        <TemplateDisplay
          v-if="template.detail"
          ref="templateDisplay"
          :template-detail="template.detail"
        />
      </div>
    </div>

    <span slot="footer">
      <el-button
        @click="isVisible = false">
        取 消
      </el-button>
      <el-button
        type="primary"
        @click="onConfirm">
        确 定
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import threadUtil from 'utils/threadUtil'
import enums from 'views/missionPlanning/enums/enums'
import TemplateDisplay from './TemplateDisplay'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  components: {
    TemplateDisplay
  },
  data () {
    return {
      isVisible: false,
      isLoading: false,
      taskRow: null, // 当前设置对应的数传任务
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
        codeRate: null // 数传码速率
      },
      codeRates: [], //码速率可选
      setting: {
        taskRow: {},
        telemetryPlanId: null,
        template: null,
        templateUserOptions: {}
      }
    }
  },
  mounted () {
    this.$EventBus.$on('showDataTransmissionSetting', async (taskRow) => {
      /* 重置数据 */
      this.resetData()
      this.codeRates = this.satellite.codeRateConfig && JSON.parse(this.satellite.codeRateConfig)
      this.template.codeRate = this.codeRates && this.codeRates[0]?.id
      this.isLoading = true
      let tempTaskRow = this.$objectUtil.deepClone(taskRow)
      this.setting.taskRow = tempTaskRow
      /* 默认任务开始时间为数传任务的预计开始时间 */
      await this.showDataTransmissionSetting(tempTaskRow)
      /* 已有设置恢复 */
      if (tempTaskRow.settings) {
        await this.recoverySetting(tempTaskRow.settings)
      }
      this.isLoading = false
    })
  },
  methods: {
    async showDataTransmissionSetting () {
      this.isVisible = true
      await this.initPlanTable()
      await this.initInstructionTemplates()
      this.$nextTick(() => {
        this.$refs.templateDisplay?.resetData()
      })
    },
    async initPlanTable () {
      let promise = await TaskPlanModel.getPlansByCondition(this.satellite.id,
        enums.taskType.TELEMETRY_PLAN.value, this.$dateUtil.formatByDefault(new Date()), this.setting.taskRow.startTime)
      this.table.data = promise.data.info
      this.$refs.planTable?.reloadData(this.table.data)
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
      /* 校验指令模板 */
      if (!tempTemplate.id) {
        this.$toastUtil.showErrorMessage('未选择任务指令模板！')
        return
      }

      /* 获取用户模板的选项 */
      this.setting.template = tempTemplate
      this.setting.instructionTemplate = tempTemplate.detail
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
    },
    /**
     * 重置vm.$data中数据
     */
    resetData () {
      Object.assign(this.$data, this.$options.data())
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    }),
    getTableHeight () {
      return document.body.clientHeight * 0.8 - 190
    }
  },
  watch: {
    'setting.taskRow.startTime': {
      handler (newVal, oldVal) {
        this.initPlanTable()
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .main-dialog {
  height: 80vh !important;

  .dialog-body {
    display: flex;
    height: calc(80vh - 190px);
  }

  .plan-select {
    width: 820px;
    height: 100%;
  }

  .template-select {
    width: calc(1600px - 10px - 820px);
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
