<!-- 成像任务的设置界面 -->
<template>
  <el-dialog
    :close-on-click-modal="false"
    :visible.sync="isVisible"
    custom-class="main-dialog"
    append-to-body
    destroy-on-close
  >
    <template slot="title">
      <div class="title">成像任务设置</div>
    </template>
    <div
      class="dialog-body"
      v-loading="isLoading"
      element-loading-text="数据加载中，请稍后..."
    >
      <div class="plan-select">
        <el-input
          class="search-input el-input-dark"
          size="small"
          v-model="keywords"
          placeholder="点击搜索名称，例如海南星座01星"
          @input="handleSearch"
          clearable
        >
          <svg-icon slot="suffix" icon="search" />
        </el-input>

        <div class="vxe-table-container">
          <vxe-table
            ref="planTable"
            align="center"
            height="100%"
            border="none"
            highlight-hover-row
            :row-config="{ isHover: true, useKey: true, keyField: 'id' }"
            :tooltip-config="{}"
          >
            <vxe-column type="seq" title="序号" width="80"></vxe-column>
            <vxe-column field="code" title="代号" width="90"></vxe-column>
            <vxe-column field="satellite.cnName" title="所属卫星" width="90"></vxe-column>
            <vxe-column field="stationInfo.name" title="站点" width="70"></vxe-column>
            <vxe-column
              field="scheduledStartTime"
              title="计划开始时间"
              min-width="100"
            ></vxe-column>
            <vxe-column
              field="scheduledEndTime"
              title="计划结束时间"
              min-width="100"
            ></vxe-column>
            <vxe-column
              field="scheduledDuration"
              title="计划时长"
              min-width="100"
            ></vxe-column>
            <vxe-column width="80" title="值班人">
              <template #default="{ row }">
                <el-tooltip
                  v-if="row.caretakerUser"
                  :content="'手机号:' + row.caretakerUser.mobile"
                  placement="bottom"
                >
                  <span>{{ row.caretakerUser.nickname }}</span>
                </el-tooltip>
                <span v-else style="color: gray" v-text="'暂未设定'" />
              </template>
            </vxe-column>
            <vxe-column width="80" title="选择">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  @click="onPlanSelected(row)"
                  class="circle-button"
                  :class="{ 'active-button': row.currentSelected }"
                >
                  选择
                </el-button>
              </template>
            </vxe-column>
          </vxe-table>
        </div>

        <!-- <u-table
          ref="planTable"
          :border="false"
          fit
          highlight-current-row
          beautifyTable
          :row-class-name="markSelectedPlan"
        >
          <u-table-column align="center" type="index" label="序号" width="50" />
          <u-table-column align="center" label="代号" prop="code" width="90" />
          <u-table-column
            align="center"
            label="所属卫星"
            prop="satellite.cnName"
            width="80"
          />
          <u-table-column
            align="center"
            label="站点"
            prop="stationInfo.name"
            width="70"
          />
          <u-table-column
            align="center"
            label="计划开始"
            prop="scheduledStartTime"
            width="80"
          />
          <u-table-column
            align="center"
            label="计划结束"
            prop="scheduledEndTime"
            width="80"
          />
          <u-table-column
            align="center"
            label="计划时长"
            prop="scheduledDuration"
            width="80"
          />
          <u-table-column align="center" label="值班人" width="80">
            <template slot-scope="scope">
              <el-tooltip
                v-if="scope.row.caretakerUser"
                :content="'手机号:' + scope.row.caretakerUser.mobile"
                placement="bottom"
              >
                <el-tag>{{ scope.row.caretakerUser.nickname }}</el-tag>
              </el-tooltip>
              <span v-else style="color: gray" v-text="'暂未设定'" />
            </template>
          </u-table-column>
          <u-table-column align="center" label="选择" width="100">
            <template slot-scope="scope">
              <el-button type="primary" @click="onPlanSelected(scope.row)">
                选择
              </el-button>
            </template>
          </u-table-column>
        </u-table> -->
      </div>

      <!-- 任务模板选择 -->
      <div class="template-select">
        <!-- 模板指令配置设定 -->
        <el-form>
          <el-form-item>
            <el-row>
              <el-col :span="3">成像时间</el-col>
              <el-col :span="18">
                <el-date-picker
                  class="el-date-picker-dark el-date-editor-readonly"
                  size="small"
                  readonly
                  :value="[setting.taskRow.startTime, setting.taskRow.endTime]"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd HH:mm:ss"
                >
                </el-date-picker>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="3">侧摆角</el-col>
              <el-col :span="4">
                <el-input
                  readonly
                  class="el-input-dark"
                  size="small"
                  placeholder="俯仰角"
                  :value="setting.taskRow.yawAngle"
                  clearable
                >
                </el-input>
              </el-col>
              <el-col :span="2" :offset="1">俯仰角</el-col>
              <el-col :span="4">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="俯仰角"
                  v-model="setting.taskRow.pitchAngle"
                  clearable
                >
                </el-input>
              </el-col>
              <el-col :span="2" :offset="1">偏航角</el-col>
              <el-col :span="4">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="偏航角"
                  v-model="setting.taskRow.headingAngle"
                  clearable
                >
                </el-input>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="3">描述</el-col>
              <el-col :span="18">
                <el-input
                  class="el-input-dark"
                  size="small"
                  placeholder="请输入任务描述"
                  v-model="setting.taskRow.description"
                  clearable
                >
                </el-input>
              </el-col>
            </el-row>
          </el-form-item>

          <el-form-item>
            <el-row>
              <el-col :span="3">任务模板</el-col>
              <el-col :span="18">
                <el-select
                  class="el-select-dark"
                  style="width: 100%"
                  size="small"
                  v-model="template.id"
                  placeholder="请选择任务模板"
                  @change="onTemplateChange"
                >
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
      <el-button type="info" @click="isVisible = false"> 取 消 </el-button>
      <el-button type="primary" @click="onConfirm"> 确 定 </el-button>
    </span>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import threadUtil from 'utils/threadUtil'
import enums from 'views/imagingTask/enums/enums'
import TemplateDisplay from './TemplateDisplay'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'

export default {
  components: {
    TemplateDisplay,
  },
  data() {
    return {
      isVisible: false,
      isLoading: false,
      taskRow: null, // 当前设置对应的成像任务
      table: {
        data: [],
      },
      template: {
        id: null, // 当前选择的模板id
        detail: {}, // 当前选择的模板详情
        options: [], // 模板的可选项
        timeType: 1, // 模板时间类型 1-任务时长 2-结束时间
        startTime: null, // 任务开始时间
        endTime: null, // 任务结束时间
      },
      setting: {
        taskRow: {},
        telemetryPlanId: null,
        template: null,
        templateUserOptions: {},
      },
      keywords: '',
    }
  },
  mounted() {
    this.$EventBus.$on('showImagingTaskSetting', async (taskRow) => {
      /* 重置数据 */
      this.resetData()

      this.isLoading = true
      let tempTaskRow = this.$objectUtil.deepClone(taskRow)
      this.setting.taskRow = tempTaskRow
      /* 默认任务开始时间为成像任务的预计开始时间 */
      await this.showImagingTaskSetting()
      /* 已有设置恢复 */
      if (tempTaskRow.settings) {
        await this.recoverySetting(tempTaskRow.settings)
      }
      this.isLoading = false
    })
  },
  methods: {
    handleSearch() {
      const keywords = this.keywords.trim().toUpperCase()
      if (keywords) {
        const tableList = this.table.data.filter((item) => {
          const cnName = item?.satellite?.cnName
          const code = item?.code?.toUpperCase()
          const stationName = item.stationInfo?.name?.toUpperCase()
          const nickname = item.caretakerUser?.nickname
          return (
            cnName?.includes(keywords) ||
            code?.includes(keywords) ||
            stationName?.includes(keywords) ||
            nickname?.includes(keywords)
          )
        })
        this.$refs.planTable?.reloadData(tableList)
      } else {
        this.$refs.planTable?.reloadData(this.table.data)
      }
    },
    async showImagingTaskSetting() {
      this.isVisible = true
      await this.initPlanTable()
      await this.initInstructionTemplates()
      this.$nextTick(() => {
        this.$refs.templateDisplay?.resetData()
      })
    },
    async initPlanTable() {
      let promise = await TaskPlanModel.getPlansByCondition(
        this.satellite.id,
        enums.taskType.TELEMETRY_PLAN.value,
        // debugger new Date('2024-05-01 00:36:11') => new Date()
        this.$dateUtil.formatByDefault(new Date()),
        this.setting.taskRow.startTime
      )
      this.table.data = promise.data.info
      this.$refs.planTable?.reloadData(this.table.data)
    },
    async initInstructionTemplates() {
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.satellite.id,
        enums.templateType.IMAGING_TEMPLATE.value
      )
      this.template.options = promise.data.info
      /* 默认展示第一个模板 */
      const defaultOption = this.template.options[0]
      this.template.id = defaultOption.id
      this.template.detail = defaultOption
    },
    onTemplateChange() {
      if (!this.template.id) {
        return
      }
      this.template.detail = this.template.options.find(
        (item) => item.id === this.template.id
      )
    },
    onConfirm() {
      let tempTemplate = this.$objectUtil.deepClone(this.template)
      /* 校验指令模板 */
      if (!tempTemplate.id) {
        this.$toastUtil.showErrorMessage('未选择任务指令模板！')
        return
      }

      /* 获取用户模板的选项 */
      this.setting.template = tempTemplate
      this.setting.instructionTemplate = tempTemplate.detail
      this.setting.templateUserOptions = this.$objectUtil.deepClone(
        this.$refs.templateDisplay.getUserOptions()
      )
      /* 校验用户指令模板选项是否填写完全 */

      /* 校验用户是否选择圈次 */
      if (!this.setting.telemetryPlanId) {
        this.$toastUtil.showErrorMessage('未选择成像对应测控圈次！')
        return
      }
      /* 将用户设置发送到可见性分析结果列表 */
      this.$EventBus.$emit(
        'onImagingTaskSettingConfirmed',
        this.$objectUtil.deepClone(this.setting)
      )
      /* 隐藏窗体 */
      this.isVisible = false
    },
    onPlanSelected(planRow) {
      // this.table.data.forEach((item) => {
      //   item.currentSelected = false
      // })
      // let plan = this.table.data.find((item) => item.id === planRow.id)
      // this.$set(plan, 'currentSelected', true)
      // this.setting.telemetryPlanId = plan.id
      this.table.data.forEach((item) => {
        if (item.id === planRow.id) {
          item.currentSelected = true
        } else {
          item.currentSelected = false
        }
      })
      this.$refs.planTable?.reloadData(this.table.data)
      this.setting.telemetryPlanId = planRow.id
    },
    markSelectedPlan(data) {
      let row = data.row
      if (row.currentSelected) {
        return 'selected-telemetry-plan'
      }
      return ''
    },
    async recoverySetting(settings) {
      let tempSettings = this.$objectUtil.deepClone(settings)
      this.setting = tempSettings
      let { telemetryPlanId, template, templateUserOptions } = tempSettings
      /* 恢复已选测控圈次 */
      let plan = this.table.data.find((item) => item.id === telemetryPlanId)
      this.$set(plan, 'currentSelected', true)
      /* 恢复指令模板 */
      this.$set(this, 'template', template)
      while (!this.$refs.templateDisplay) {
        await threadUtil.sleep(100)
      }
      this.$refs.templateDisplay.setUserOptions(templateUserOptions)
      /* show result message */
      this.$toastUtil.showSuccessMessage('成像任务设置已恢复！')
    },
    /**
     * 重置vm.$data中数据
     */
    resetData() {
      Object.assign(this.$data, this.$options.data())
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
  watch: {
    'setting.taskRow.startTime': {
      handler(newVal, oldVal) {
        this.initPlanTable()
      },
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
:deep(.main-dialog) {
  width: max(90%, 1500px) !important;
  margin-top: 10vh !important;
  height: 80vh !important;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  padding: 8px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .vxe-table {
      color: #fff;
      .vxe-table--render-wrapper {
        background: transparent !important;
      }
      .vxe-table--header-wrapper {
        background: transparent !important;
        .vxe-table--header {
          border-bottom: 1px solid #203737;
        }
        .row--hover {
          background: rgba($color: #fff, $alpha: 0.1) !important;
        }
      }
      .vxe-cell--title,
      .vxe-cell--label {
        font-size: 12px;
        color: rgba($color: #ffffff, $alpha: 0.85);
      }
    }
    .el-row .el-col {
      color: #c7c5c5;
    }
    .el-loading-mask {
      background-color: rgba($color: #fff, $alpha: 0.3) !important;
      .circular .path {
        stroke: #6dffe9;
      }
      .el-loading-text {
        color: #6dffe9;
      }
    }
  }
  .el-dialog__footer {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
  }
  .el-button {
    padding: 8px 12px;
    background: transparent !important;
    border: none !important;
  }
  .el-button--info {
    color: #909399;
  }
  .el-button--primary {
    color: #6dffe9;
    border: 1px solid #6dffe9;
  }
  .circle-button {
    color: #fff;
    padding: 2px 4px;
    border: 1px solid #a9dfd8 !important;
    background: rgba($color: #a9dfd8, $alpha: 0.12) !important;
    &.active-button {
      color: #1c1c1c;
      background: #a9dfd8 !important;
    }
  }
  .dialog-body {
    display: flex;
    height: calc(80vh - 37px - 48px - 40px);
  }

  .plan-select {
    width: 50%;
    .search-input {
      background-color: #1d1d1d;
      overflow: hidden;
      border-radius: 12px !important;
      .svg-icon {
        position: relative;
        top: 2px;
        width: 28px !important;
        height: 28px !important;
      }
    }
  }
  .vxe-table-container {
    height: calc(100% - 40px);
  }

  .template-select {
    width: 45%;
    height: 100%;
    margin-left: 5%;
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
