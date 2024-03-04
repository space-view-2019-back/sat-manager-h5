<template>
  <div
    class="mission-planning-result-display__main-container"
    element-loading-text="可见性分析中..."
    v-loading.body="resultTable.isLoading"
  >
    <div class="title">
      <p>仿真分析结果</p>

      <div style="display: flex; align-items: center">
        <div style="width: 10px; height: 10px; background: moccasin; margin-right: 5px" />
        <div style="margin-right: 10px">已选择任务</div>
        <div
          style="
            width: 10px;
            height: 10px;
            background: darkseagreen;
            margin-left: 10px;
            margin-right: 5px;
          "
        />
        <div style="margin-right: 10px">已设置指令的任务</div>
        <div
          style="
            width: 10px;
            height: 10px;
            background: #ffa2a2;
            margin-left: 10px;
            margin-right: 5px;
          "
        />
        <div style="margin-right: 10px">存在冲突的任务</div>
      </div>

      <!-- TODO：待完善 -->
      <!--<p>{{ `轨道类型：两行数，两行时间：` }}</p>-->
    </div>

    <!-- 提示消息Label栏 -->
    <MessageLabel class="message-label">
      {{ `已选择 ${resultTable.selectedNum} 项` }}
      <el-button type="text">全选</el-button>
      <el-button type="text">清空</el-button>
    </MessageLabel>

    <u-table
      ref="resultTable"
      :height="getTableHeight"
      row-key="id"
      use-virtual
      :big-data-checkbox="true"
      show-body-overflow="tooltip"
      :border="false"
      fit
      beautifyTable
      size="mini"
      :row-height="50"
      :row-class-name="markTask"
      :data="resultTable.data"
      @selection-change="onResultTableSelectChange"
      :data-changes-scroll-top="false"
    >
      <u-table-column type="selection" width="35" />
      <u-table-column align="center" label="序号" type="index" min-width="45" />
      <u-table-column align="center" label="任务类型" min-width="70">
        <template slot-scope="{ row }">
          <el-tag effect="dark" type="primary">{{ row.taskType }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="运营商" min-width="70">
        <template slot-scope="{ row }">
          <el-tag type="success">{{ row.targetProvider.name }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="圈号" prop="periodNum" min-width="70" />
      <u-table-column
        align="center"
        label="地面站名称"
        prop="targetName"
        min-width="100"
      />
      <u-table-column align="center" label="开始时间" prop="startTime" min-width="135" />
      <u-table-column align="center" label="结束时间" prop="endTime" min-width="135" />
      <u-table-column align="center" label="持续时间(min)" width="100">
        <template slot-scope="{ row }">
          <p>{{ row.duration.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最低仰角" min-width="70">
        <template slot-scope="{ row }">
          <p>{{ row.minElevation && row.minElevation.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最高仰角" min-width="70">
        <template slot-scope="{ row }">
          <p>{{ row.maxElevation && row.maxElevation.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="使用两行" min-width="130">
        <template slot-scope="{ row }">
          <el-button type="text" @click="showTleDialog(row.tle)">
            {{ row.tle.tleTime }}
          </el-button>
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" min-width="140">
        <template slot-scope="{ row }">
          <el-button
            v-if="row.conflictResult.isConflicting"
            type="text"
            @click="showConflictDetail(row.conflictResult)"
          >
            冲突详情
          </el-button>
          <el-button
            v-if="row.taskType === '测控'"
            type="text"
            @click="editPlanInstructions(row)"
          >
            编辑指令
          </el-button>
          <el-button
            v-if="row.taskType === '数传'"
            type="text"
            @click="editDataTransmissionSetting(row)"
          >
            数传设置
          </el-button>
        </template>
      </u-table-column>
    </u-table>

    <div class="operation-container">
      <el-button size="small" @click="exportResults" :disabled="true">
        结果导出
      </el-button>
      <el-button
        type="primary"
        size="small"
        @click="saveResults"
        :disabled="resultTable.isSaving"
      >
        添加任务
      </el-button>
    </div>

    <conflict-detail ref="conflictDetail" />
    <el-dialog
      v-if="tleDialog.tle"
      title="两行数详情"
      :visible.sync="tleDialog.visible"
      append-to-body
    >
      <el-descriptions :column="1">
        <el-descriptions-item label="卫星代号">
          {{ tleDialog.tle.name }}
        </el-descriptions-item>
        <el-descriptions-item label="Line 1">
          {{ tleDialog.tle.tleLine1 }}
        </el-descriptions-item>
        <el-descriptions-item label="Line 2">
          {{ tleDialog.tle.tleLine2 }}
        </el-descriptions-item>
        <el-descriptions-item label="两行时间">
          {{ tleDialog.tle.tleTime }}
        </el-descriptions-item>
        <el-descriptions-item label="爬取时间">
          {{ tleDialog.tle.insertTime }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import MessageLabel from 'components/MessageLabel'
import ConflictDetail from './ConflictDetail'
import arrayUtil from 'utils/arrayUtil'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import heightMinix from 'utils/heightMinix'

export default {
  components: {
    MessageLabel,
    ConflictDetail,
  },
  props: ['defaultPageHeight'],
  mixins: [heightMinix],
  data() {
    return {
      resultTable: {
        data: [],
        selectedNum: 0,
        selectedData: [],
        isLoading: false,
        isSaving: false, // 是否正在保存任务
      },
      tleDialog: {
        visible: false,
        tle: null,
      },
    }
  },
  mounted() {
    /* 设置可见性分析结果 */
    this.$EventBus.$on('setResultTableData', (data) => {
      this.setResultTableData(data)
    })
    /* 开启可见性分析Loading */
    this.$EventBus.$on('startResultTableLoading', (data) => {
      this.resultTable.isLoading = true
    })
    /* 关闭可见性分析Loading */
    this.$EventBus.$on('stopResultTableLoading', (data) => {
      this.resultTable.isLoading = false
    })
    /* 当测控圈次设置被设定 */
    this.$EventBus.$on(
      'onTelemetryPlanSettingConfirmed',
      (telemetryPlan, instructions) => {
        let plan = this.resultTable.data.find((item) => item.uuid === telemetryPlan.uuid)
        this.$set(plan, 'instructionList', instructions)
      }
    )
    /* 当数传任务设置被设定 */
    this.$EventBus.$on('onDataTransmissionSettingConfirmed', (settings) => {
      let task = this.resultTable.data.find((item) => item.uuid === settings.taskRow.uuid)
      this.$set(task, 'startTime', settings.taskRow.startTime)
      this.$set(task, 'endTime', settings.taskRow.endTime)
      this.$set(task, 'settings', settings)
      this.$set(task, 'instructionTemplate', settings.instructionTemplate)
      this.$set(task, 'codeRate', settings.template.codeRate)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('setResultTableData')
    this.$EventBus.$off('startResultTableLoading')
    this.$EventBus.$off('stopResultTableLoading')
    this.$EventBus.$off('onTelemetryPlanSettingConfirmed')
    this.$EventBus.$off('onDataTransmissionSettingConfirmed')
  },
  methods: {
    onResultTableSelectChange(selection) {
      this.resultTable.selectedNum = selection.length
      this.resultTable.selectedData = selection

      /* 清空所有数据的已选标志位 */
      this.resultTable.data.forEach((item) => {
        item.selected = false
      })
      /* 标记已选数据 */
      selection.forEach((item) => {
        item.selected = true
      })
    },
    async setResultTableData(data) {
      this.resultTable.isLoading = true
      /* 将冲突结果放入数据中 */
      let conflictResultMap = await this.checkConflictBatch(data)
      data.forEach((item) => {
        item.conflictResult = conflictResultMap[item.uuid]
      })

      this.resultTable.data = data
      this.resultTable.isLoading = false
    },
    editPlanInstructions(row) {
      this.$EventBus.$emit('showTelemetryPlanSetting', row)
    },
    exportResults() {
      this.$toastUtil.showMessage('功能开发中，敬请期待...', 'success')
    },
    async checkConflictBatch(data) {
      /* 设置可见性分析结果前对任务进行冲突检测 */
      let checkConflictPlans = []
      data.forEach((e) => {
        let type = e.taskType === '测控' ? 1 : e.taskType === '数传' ? 2 : null
        checkConflictPlans.push({
          key: e.uuid,
          type: type,
          satelliteId: this.satellite.id,
          stationId: e.targetId,
          startTime: e.startTime,
          endTime: e.endTime,
        })
      })
      let promise = await TaskPlanModel.checkConflictBatch(checkConflictPlans)
      return promise.data.info
    },
    async saveResults() {
      this.resultTable.isSaving = true
      if (!this.resultTable.selectedNum) {
        this.$toastUtil.showMessage('请选择待添加任务', 'error')
        this.resultTable.isSaving = false
        return
      }
      /* 任务分组 */
      let telemetryPlans = []
      let dataTransmissionTasks = []
      this.resultTable.selectedData.forEach((item) => {
        switch (item.taskType) {
          case '测控':
            telemetryPlans.push(item)
            break
          case '数传':
            dataTransmissionTasks.push(item)
            break
        }
      })
      /* 保存测控任务 */
      if (arrayUtil.isNotEmpty(telemetryPlans)) {
        await this.saveTelemetryPlan(telemetryPlans)
      }
      /* 保存数传任务 */
      if (arrayUtil.isNotEmpty(dataTransmissionTasks)) {
        await this.saveDataTransmissionTasks(dataTransmissionTasks)
      }

      this.resultTable.isSaving = false
      this.clearResultTableData()
      this.$toastUtil.showMessage('任务添加成功！', 'success')
      this.$EventBus.$emit('refreshMissionList')
    },
    async saveTelemetryPlan(telemetryPlans) {
      let telemetryPlansToSave = []
      telemetryPlans.forEach((telemetryPlan) => {
        let temp = {
          satelliteId: this.satellite.id,
          receiveStationId: telemetryPlan.targetId,
          sendStationId: telemetryPlan.targetId,
          maxElevation: telemetryPlan.maxElevation,
          minElevation: telemetryPlan.minElevation,
          scheduledStartTime: telemetryPlan.startTime,
          scheduledEndTime: telemetryPlan.endTime,
          scheduledDuration: telemetryPlan.duration,
          taskType: 1,
          detailList: [],
        }
        if (telemetryPlan.instructionList) {
          telemetryPlan.instructionList.forEach((instruction) => {
            temp.detailList.push({
              insType: instruction.type,
              instructionSendType: instruction.instructionSendType ? 1 : 4, // 1-需要前后判 4-不需要前后判
              insId: instruction.id,
              dataBlock: {
                content: instruction.content,
                description: instruction.name,
              },
            })
          })
        }
        telemetryPlansToSave.push(temp)
      })
      return await TelemetryPlanModel.saveBatch(telemetryPlansToSave)
    },
    async saveDataTransmissionTasks(tasks) {
      let params = []
      tasks.forEach((task) => {
        let taskTemp = this.$objectUtil.deepClone(task)
        taskTemp.satelliteId = this.satellite.id
        taskTemp.description = '任务规划创建的数传任务'
        taskTemp.taskType = 2
        taskTemp.stationId = task.targetId
        taskTemp.scheduledStartTime = task.startTime
        taskTemp.scheduledEndTime = task.endTime
        taskTemp.telemetryPlanId = task.settings.telemetryPlanId

        params.push({
          isNeedInstruction: true,
          instructionTemplate: taskTemp.instructionTemplate,
          templateOptions: taskTemp.settings.templateUserOptions,
          dataTransmissionTask: taskTemp,
        })
      })
      await DataTransmissionTaskModel.saveBatch(params)
    },
    markTask(data) {
      let row = data.row
      let classArr = []
      if (row.selected) {
        classArr.push('selected-task')
      }
      if (arrayUtil.isNotEmpty(row.instructionList)) {
        classArr.push('configured-telemetry-plan')
      }
      if (row.settings) {
        classArr.push('configured-data-transmission-task')
      }
      if (row.conflictResult?.isConflicting) {
        classArr.push('conflicting-task')
      }
      return classArr.join(' ')
    },
    clearResultTableData() {
      this.resultTable.data = []
      this.resultTable.selectedData = []
      this.resultTable.selectedNum = 0
    },
    editDataTransmissionSetting(row) {
      /* 打开设置页 */
      this.$EventBus.$emit('showDataTransmissionSetting', row)
    },
    showConflictDetail(conflictResult) {
      this.$refs.conflictDetail.openDialog(conflictResult)
    },
    showTleDialog(tle) {
      this.tleDialog.visible = true
      this.tleDialog.tle = tle
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.missionPlanning.satellite,
    }),
    getTableHeight() {
      return this.innerHeight - (this.defaultPageHeight + 310)
    },
  },
  watch: {
    satellite(newVal, oldVal) {
      this.clearResultTableData()
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss">
.mission-planning-result-display__main-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  height: 100%;
  position: relative;

  /* 仿真分析结果标题 */
  & > .title {
    width: 96%;
    height: 25px;
    display: flex;
    padding: 10px;
    justify-content: space-between;
    align-items: center;

    > p:nth-of-type(1) {
      color: #515a6e;
      font-weight: bold;
      font-size: 13px;
    }

    > p:nth-of-type(2) {
      font-size: 13px;
      color: blue;
    }
  }

  /* 消息提示框 */
  & > .message-label {
    height: 35px;
    width: 98%;
    font-size: 10px;
    margin-bottom: 5px;

    & > .el-button {
      margin-left: 10px;
      font-size: 10px;
    }
  }

  /* 分析结果操作框 */
  & > .operation-container {
    display: flex;
    justify-content: right;
    position: absolute;
    bottom: 1%;
    right: 1%;
  }

  /* 已选任务 */
  .selected-task {
    background: moccasin !important;
  }

  /* 已配置完成的圈次/任务 */
  .configured-telemetry-plan,
  .configured-data-transmission-task {
    background: darkseagreen !important;
  }

  /* 存在冲突的任务 */
  .conflicting-task {
    background: #ffa2a2 !important;
  }
}
</style>
