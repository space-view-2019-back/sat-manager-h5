<template>
  <div
    class="mission-planning-result-display__main-container"
    element-loading-text="可见性分析中..."
    v-loading.body="resultTable.isLoading">
    <div class="title">
      <p>仿真分析结果</p>

      <div style="display: flex;align-items: center">
        <div style="width: 10px;height: 10px;background: darkseagreen"></div>
        <div>已设置指令的测控圈次</div>
      </div>

      <p v-if="orbit.type === 1">{{ `轨道类型：两行数，两行时间：${orbit.data.tleTime}` }}</p>
      <p v-if="orbit.type === 2">{{ `轨道类型：自定义两行数` }}</p>
    </div>

    <!-- 提示消息Label栏 -->
    <MessageLabel class="message-label">
      {{ `已选择${resultTable.selectedNum}项` }}
      <el-button type="text">全选</el-button>
      <el-button type="text">清空</el-button>
    </MessageLabel>

    <u-table ref="resultTable" :height="getTableHeight"
             row-key="id" use-virtual :big-data-checkbox="true"
             show-body-overflow="tooltip" :border="false" fit
             beautifyTable size="mini" :row-height="50"
             :row-class-name="markConfiguredTask"
             :data="resultTable.data"
             @selection-change="onResultTableSelectChange">
      <u-table-column type="selection" width="35"/>
      <u-table-column align="center" label="序号" type="index" min-width="45"/>
      <u-table-column align="center" label="任务类型" min-width="70">
        <template slot-scope="{row}">
          <el-tag effect="dark" type="primary">{{ row.taskType }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="运营商" min-width="70">
        <template slot-scope="{row}">
          <el-tag type="success">{{ row.targetProvider.name }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="地面站名称" prop="targetName" min-width="100"/>
      <u-table-column align="center" label="开始时间" prop="startTime" min-width="135"/>
      <u-table-column align="center" label="结束时间" prop="endTime" min-width="135"/>
      <u-table-column align="center" label="持续时间(min)" width="100">
        <template slot-scope="{row}">
          <p>{{ row.duration.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最低仰角" min-width="70">
        <template slot-scope="{row}">
          <p>{{ row.minElevation.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最高仰角" min-width="70">
        <template slot-scope="{row}">
          <p>{{ row.maxElevation.toFixed(2) }}</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" min-width="100">
        <template slot-scope="{row}">
          <el-button v-if="row.taskType==='测控'" type="text" @click="editPlanInstructions(row)">编辑指令</el-button>
          <el-button v-if="row.taskType==='数传'" type="text" @click="editDataTransmissionSetting(row)">数传设置</el-button>
        </template>
      </u-table-column>
    </u-table>

    <div class="operation-container">
      <el-button size="small" @click="exportResults" :disabled="true">结果导出</el-button>
      <el-button type="primary" size="small" @click="saveResults" :disabled="resultTable.isSaving">添加任务</el-button>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import arrayUtil from 'utils/arrayUtil'
import MessageLabel from 'components/MessageLabel'
import TelemetryPlanModel from 'api/sat-task/TelemetryPlanModel'
import DataTransmissionTaskModel from 'api/sat-task/DataTransmissionTaskModel'

export default {
  components: {
    MessageLabel
  },
  data () {
    return {
      resultTable: {
        data: [],
        selectedNum: 0,
        selectedData: [],
        isLoading: false,
        isSaving: false // 是否正在保存任务
      }
    }
  },
  mounted () {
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
    this.$EventBus.$on('onTelemetryPlanSettingConfirmed', (telemetryPlan, instructions) => {
      let plan = this.resultTable.data.find(item => item.uuid === telemetryPlan.uuid)
      this.$set(plan, 'instructionList', instructions)
      this.$EventBus.$emit('resetTelemetryPlanSetting')
    })
    /* 当数传任务设置被设定 */
    this.$EventBus.$on('onDataTransmissionSettingConfirmed', (setting) => {
      let task = this.resultTable.data.find(item => item.uuid === setting.taskRow.uuid)
      this.$set(task, 'startTime', setting.taskStartTime)
      this.$set(task, 'endTime', setting.taskEndTime)
      this.$set(task, 'settings', setting)
      this.$EventBus.$emit('resetDataTransmissionSetting')
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('setResultTableData')
    this.$EventBus.$off('startResultTableLoading')
    this.$EventBus.$off('stopResultTableLoading')
    this.$EventBus.$off('onTelemetryPlanSettingConfirmed')
    this.$EventBus.$off('onDataTransmissionSettingConfirmed')
  },
  methods: {
    onResultTableSelectChange (selection) {
      this.resultTable.selectedNum = selection.length
      this.resultTable.selectedData = selection
    },
    setResultTableData (data) {
      this.resultTable.data = data
    },
    editPlanInstructions (row) {
      this.$EventBus.$emit('showTelemetryPlanSetting', row)
    },
    exportResults () {
      this.$toastUtil.showMessage('功能开发中，敬请期待...', 'success')
    },
    async saveResults () {
      this.resultTable.isSaving = true
      if (!this.resultTable.selectedNum) {
        this.$toastUtil.showMessage('请选择待添加任务', 'error')
        this.resultTable.isSaving = false
        return
      }
      /* 任务分组 */
      let telemetryPlans = []
      let dataTransmissionTasks = []
      this.resultTable.selectedData.forEach(item => {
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
        let telemetryPlanPromise = await this.saveTelemetryPlan(telemetryPlans)
      }
      /* 保存数传任务 */
      if (arrayUtil.isNotEmpty(dataTransmissionTasks)) {
        let dataTransmissionPromise = await this.saveDataTransmissionTasks(dataTransmissionTasks)
      }

      this.resultTable.isSaving = false
      this.clearResultTableData()
      this.$toastUtil.showMessage('任务添加成功！', 'success')
      this.$EventBus.$emit('refreshMissionList')
    },
    async saveTelemetryPlan (telemetryPlans) {
      let telemetryPlansToSave = []
      telemetryPlans.forEach(telemetryPlan => {
        let temp = {
          satelliteId: this.satellite.id,
          stationId: telemetryPlan.targetId,
          maxElevation: telemetryPlan.maxElevation,
          minElevation: telemetryPlan.minElevation,
          scheduledStartTime: telemetryPlan.startTime,
          scheduledEndTime: telemetryPlan.endTime,
          scheduledDuration: telemetryPlan.duration,
          taskType: 1,
          detailList: []
        }
        if (telemetryPlan.instructionList) {
          telemetryPlan.instructionList.forEach(instruction => {
            temp.detailList.push({
              insType: instruction.type,
              instructionSendType: instruction.instructionSendType ? 1 : 4, // 1-需要前后判 4-不需要前后判
              insId: instruction.id,
              dataBlock: {
                content: instruction.content,
                description: instruction.name
              }
            })
          })
        }
        telemetryPlansToSave.push(temp)
      })
      return await TelemetryPlanModel.saveBatch(telemetryPlansToSave)
    },
    async saveDataTransmissionTasks (tasks) {
      let params = []
      tasks.forEach(task => {
        console.log(task)
        params.push({
          satelliteId: this.satellite.id,
          scheduledStartTime: task.startTime,
          scheduledEndTime: task.endTime,
          maxElevation: task.maxElevation,
          minElevation: task.minElevation,
          telemetryPlanId: task.settings.telemetryPlanId,
          templateId: task.settings.template.id,
          templateStartTime: task.settings.template.startTime,
          templateEndTime: task.settings.template.endTime,
          templateOptions: task.settings.templateUserOptions,
          stationId: task.targetId
        })
      })
      await DataTransmissionTaskModel.saveBatch(params)
    },
    markConfiguredTask (data) {
      let row = data.row
      if (arrayUtil.isNotEmpty(row.instructionList)) {
        return 'configured-telemetry-plan'
      }
      if (row.settings) {
        return 'configured-data-transmission-task'
      }
      return ''
    },
    clearResultTableData () {
      this.resultTable.data = []
      this.resultTable.selectedData = []
      this.resultTable.selectedNum = 0
    },
    editDataTransmissionSetting (row) {
      /* 打开前先清除一下Component中的数据 */
      this.$EventBus.$emit('resetDataTransmissionSetting')
      /* 打开设置页 */
      this.$nextTick(() => {
        this.$EventBus.$emit('showDataTransmissionSetting', row)
      })
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      orbit: state => state.missionPlanning.orbit
    }),
    getTableHeight () {
      return this.$nextTick(() => {
        let containerDom = document.getElementsByClassName('app__main')[0]
        return containerDom.offsetHeight * 0.863 * 0.84
      })
    }
  },
  watch: {
    satellite (newVal, oldVal) {
      this.clearResultTableData()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.mission-planning-result-display__main-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  justify-items: center;
  align-items: center;

  /* 仿真分析结果标题 */
  & > .title {
    width: 100%;
    height: 4%;
    padding: 0 2% 0 2%;
    display: flex;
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
    height: 4%;
    width: 97%;
    margin: 0.5% 0 0.5% 0;

    & > .el-button:nth-of-type(1) {
      margin-left: 8px;
    }

    & > .el-button:nth-of-type(2) {
      margin-left: 6px;
    }
  }

  /* 分析结果操作框 */
  & > .operation-container {
    margin-top: 0.5%;
    height: 5%;
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }

  /* 已配置完成的圈次/任务 */
  .configured-telemetry-plan, .configured-data-transmission-task {
    background: darkseagreen !important;
  }
}
</style>
