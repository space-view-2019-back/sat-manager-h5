<!-- 初步分析页 -->
<template>
  <div class="analysis-final-result"
       v-loading="loading.conflictLoading"
       element-loading-text="正在进行任务冲突检测..."
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(255, 255, 255, 0.9)">
    <!-- 当前已选中条目 -->
    <select-table-header class="select-tips">
      <template v-slot:content>
        <span>
          当前选中了<span class="color">{{ table.selectedNum }}</span>项
        </span>

        <div style="display: flex;align-items: center">
          <div style="width: 10px;height: 10px;background: #FFA2A2;margin-right: 5px"/>
          <div style="margin-right: 10px">存在冲突任务</div>
          <div style="width: 10px;height: 10px;background: #8FBC8F;margin-left: 10px;margin-right: 5px"/>
          <div style="margin-right: 10px">完成设置任务</div>
        </div>

        <span class="tips-buttons">
          <el-button
            class="tips-button"
            type="text"
            @click="stepBack()">
            返回上步
          </el-button>
          <el-button
            class="tips-button"
            type="text"
            @click="removeResultBatch()">
            清除结果
          </el-button>
          <el-button
            class="tips-button"
            type="text"
            @click="showTaskPlanningDialog()">
            插入数传
          </el-button>
          <el-button
            class="tips-button"
            type="text"
            @click="saveResultBatch()">
            添加任务
          </el-button>
        </span>
      </template>
    </select-table-header>

    <!-- 表单数据 -->
    <u-table
      ref="finalTable"
      :border="false"
      :data="finalList"
      :height="table.height"
      show-body-overflow="tooltip"
      fit beautifyTable size="small"
      :data-changes-scroll-top="false"
      @selection-change="onSelectionChange()"
      :row-class-name="markTask"
      :row-key="getRowKey">
      <u-table-column width="35" type="expand">
        <template slot-scope="{row}">
          <div>关联成像任务</div>
          <div
            class="associated-tasks-block"
            v-for="task in row.associatedTasks"
            :key="task.key">
            <div class="item"><span>类型：</span>{{ task.type }}</div>
            <div class="item"><span>名称：</span>{{ task.name }}</div>
            <div class="item"><span>开始时间：</span>{{ task.visibleDetail.startTime }}</div>
            <div class="item"><span>结束时间：</span>{{ task.visibleDetail.endTime }}</div>
            <div class="item"><span>时长：</span>{{ task.visibleDetail.duration }}秒</div>
          </div>
        </template>
      </u-table-column>
      <u-table-column align="center" type="selection" width="35" reserve-selection/>
      <u-table-column align="center" type="index" label="序号" width="45"/>
      <u-table-column align="center" prop="type" label="类型" min-width="65"/>
      <u-table-column align="center" prop="name" label="目标名称" min-width="100"/>
      <u-table-column align="center" prop="visibleDetail.startTime" label="预计开始时间" min-width="120"/>
      <u-table-column align="center" prop="visibleDetail.endTime" label="预计结束时间" min-width="120"/>
      <u-table-column align="center" label="预计时长" min-width="100">
        <template slot-scope="{row}">
          {{ `${row.visibleDetail.duration}秒` }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="太阳高度角" width="95">
        <template slot-scope="{row}">
          {{ `${row.visibleDetail.pointSolarInfo.altitude}°` }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="侧摆角" width="105">
        <template slot-scope="{row}">
          {{ row.yawAngle ? `${row.yawAngle}°` : '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="任务间隔" width="75">
        <template slot-scope="{row}">
          {{ row.intervalTime ? `${row.intervalTime}分` : '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" width="150">
        <template slot-scope="{row}">
          <el-button
            size="mini"
            type="text"
            @click="removeResult(row)">
            删除任务
          </el-button>
          <el-button
            size="mini"
            type="text"
            @click="showSettingDialog(row)">
            详细设置
          </el-button>
        </template>
      </u-table-column>
    </u-table>

    <task-planning-dialog ref="taskPlanningDialog"/>
    <imaging-task-setting/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import SelectTableHeader from 'components/SelectTableHeader'
import TaskPlanningDialog from './TaskPlanningDialog'
import ImagingTaskSetting from '../settingDialog/ImagingTaskSetting'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import TaskPlanModel from 'api/sat-task/TaskPlanModel'
import DataTransmissionTaskModel from 'api/sat-task/DataTransmissionTaskModel'
import ImagingTaskModel from 'api/sat-task/ImagingTaskModel'
import geojsonRewind from 'geojson-rewind'

export default {
  name: 'AnalysisFinalResult',
  components: {
    SelectTableHeader,
    TaskPlanningDialog,
    ImagingTaskSetting
  },
  data () {
    return {
      table: {
        selectedNum: 0,
        height: 100,
        currentRow: null // 当前正在操作的row
      },
      loading: {
        conflictLoading: false,
        analysisLoadingMap: {}
      }
    }
  },
  mounted () {
    this.registerOnEventBus()
    this.getTableHeight()
    /* 默认全选数据 */
    this.$refs.finalTable.toggleAllSelection()
    /* 检测圈次冲突 */
    this.checkConflictBatch()
  },
  beforeDestroy () {
    this.clearVisibleAreas()
    this.destroyFromEventBus()
  },
  methods: {
    onSelectionChange () {
      this.table.selectedNum = this.getSelectedData().length
      /* 选项变更时重绘可见区域 */
      this.repaintVisibleAreas()
    },
    getSelectedData () {
      return this.$refs.finalTable.getCheckboxRecords()
    },
    removeResult (result) {
      /* 用于修复u-table中数据删除后getCheckboxRecords()时被删除数据依旧还在的bug */
      this.$refs.finalTable.toggleRowSelection([{
        row: result,
        selected: false
      }])

      let cloneFinalList = cloneDeep(this.finalList)
      let index = cloneFinalList.findIndex(e => e.key === result.key)
      if (index === -1) {
        return
      }
      this.clearVisibleAreas()

      /* 删除数据 */
      cloneFinalList.splice(index, 1)
      store.commit('imagingPlanning/SET_FINAL_LIST', cloneFinalList)

      /* 数据变更后重绘可见区域图层 */
      this.onSelectionChange()
    },
    removeResultBatch () {
      let selectedResults = this.getSelectedData()
      selectedResults.forEach(result => this.removeResult(result))
    },
    async saveResultBatch () {
      let selectedResults = this.getSelectedData()
      if (!selectedResults.length) {
        this.$toastUtil.showErrorMessage('请选择待保存结果！')
        return
      }

      /* 校验结果是否正常 */
      for (let result of selectedResults) {
        if (!result.taskDetail?.settings) {
          this.$toastUtil.showErrorMessage(`任务“${result.name}”未进行详细设置`)
          return
        }
      }

      /* 数传任务归类入库 */
      let dataTransmissionTaskParams = []
      selectedResults
        .filter(e => e.type === '数传任务')
        .forEach(result => {
          let taskDetail = result.taskDetail
          let settings = taskDetail?.settings
          let task = {
            satelliteId: this.satellite.id,
            description: '成像任务规划创建的数传任务',
            taskType: 2,
            stationId: taskDetail.targetId,
            scheduledStartTime: taskDetail.startTime,
            scheduledEndTime: taskDetail.endTime,
            telemetryPlanId: settings?.telemetryPlanId,
            imagingTaskIds: result.associatedTasks.map(e => e.key).join(','),
            minElevation: taskDetail.minElevation,
            maxElevation: taskDetail.maxElevation
          }
          dataTransmissionTaskParams.push({
            presetId: taskDetail.id,
            isNeedInstruction: !!(settings?.instructionTemplate),
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            dataTransmissionTask: task
          })
        })
      let dataTransmissionPromise = await DataTransmissionTaskModel.saveBatch(dataTransmissionTaskParams)

      /* 成像任务归类入库 */
      let imagingTaskParams = []
      selectedResults
        .filter(e => e.type !== '数传任务')
        .forEach(result => {
          let visibleDetail = result.visibleDetail
          let settings = result.taskDetail?.settings
          let task = {
            satelliteId: this.satellite.id,
            type: 1,
            taskType: 3,
            scheduledStartTime: visibleDetail.startTime,
            scheduledEndTime: visibleDetail.endTime,
            description: result.description,
            telemetryPlanId: settings?.telemetryPlanId,
            rollAngle: settings?.taskRow.yawAngle,
            headingAngle: settings?.taskRow.headingAngle,
            pitchAngle: settings?.taskRow.pitchAngle,
            dataTransmissionTaskIds: result.dataTransmissionTaskIds ? Array.from(result.dataTransmissionTaskIds).join(',') : undefined,
            demandId: result.demandDetail?.id
          }
          imagingTaskParams.push({
            presetId: result.key,
            isNeedInstruction: !!(settings?.instructionTemplate),
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            imagingTask: task
          })
        })
      let imagingPromise = await ImagingTaskModel.saveBatch(imagingTaskParams)

      if (dataTransmissionPromise.data.status && imagingPromise.data.status) {
        this.$toastUtil.showSuccessMessage('任务添加成功！')
        await this.checkConflictBatch()
      } else {
        this.$toastUtil.showSuccessMessage('任务添加失败！')
      }
    },
    stepBack () {
      this.$EventBus.$emit('changeCurrentStep', -1)
    },
    getTableHeight () {
      this.$nextTick(() => {
        this.table.height = document.getElementsByClassName('analysis-final-result')[0].offsetHeight - 40
      })
    },
    /**
     * 清除目标可见区域图层
     */
    clearVisibleAreas () {
      let finalList = cloneDeep(this.finalList)
      finalList.forEach(result => {
        result.visibleAreaLeafletIds?.forEach(leafletId => {
          this.$EventBus.$emit('removeLayer', leafletId)
        })
        delete result.visibleAreaLeafletIds
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 重绘目标可见区域图层
     */
    repaintVisibleAreas () {
      this.clearVisibleAreas()
      /* 过滤出需要绘制可见区域的数据 */
      let paintKeys = this.getSelectedData().map(e => e.key)
      /* 绘制可见区域 */
      this.$EventBus.$emit('paintFinalVisibleAreas', paintKeys)
    },
    /**
     * 检测圈次冲突
     */
    async checkConflictBatch () {
      this.loading.conflictLoading = true
      /* 等待一会儿，等待图层绘制完毕 */
      await this.$threadUtil.sleep(1000)
      /* 封装冲突检测入参 */
      let finalList = cloneDeep(this.finalList)
      let params = []
      finalList.forEach(result => {
        if (!result.visibleDetail || result.type === '数传任务') {
          return
        }

        params.push({
          key: result.key,
          type: 3,
          satellite: this.satellite.id,
          startTime: result.visibleDetail.startTime,
          endTime: result.visibleDetail.endTime
        })
      })

      let promise = await TaskPlanModel.checkConflictBatch(params)
      if (!promise.data.status) {
        this.loading.conflictLoading = false
        this.$toastUtil.showErrorMessage(`结果任务冲突检测失败！原因：${promise.data.msg}`)
      }

      let keyConflictResultMap = promise.data.info
      finalList.forEach(detailedResult => {
        detailedResult.conflictResult = keyConflictResultMap[detailedResult.key]
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
      this.loading.conflictLoading = false
    },
    markTask (data) {
      let row = data.row
      let classNames = []
      if (row.type !== '数传任务') {
        classNames.push('imaging-task')
      }
      if (row.taskDetail?.settings) {
        classNames.push('configured-task')
      }
      if (row.conflictResult?.isConflicting) {
        classNames.push('conflicting-task')
      }
      return classNames.join(' ')
    },
    showConflictDetail (row) {
      this.$refs.conflictDetail.openDialog(row.conflictResult)
    },
    async handleYawAngleChange (row) {
      const rowKey = row.key
      let finalList = cloneDeep(this.finalList)
      let result = finalList.find(e => e.key === rowKey)

      const satelliteId = this.satellite.id
      this.loading.analysisLoadingMap[rowKey] = true

      /* 生成 satelliteIdTleMap和satelliteIdYawAngleMap */
      let satelliteIdTleMap = {}
      if (['1', '2'].includes(result.orbit.type.toString())) {
        if (satelliteId === result.orbit.satelliteId) {
          satelliteIdTleMap[satelliteId] = result.orbit.data
        }
      }
      let satelliteIdYawAngleMap = {}
      satelliteIdYawAngleMap[satelliteId] = result.yawAngle

      /* 组装接口入参 */
      if (result.visibleDetail) {
        let startTime = this.$dateUtil.formatByDefault(new Date(new Date(result.visibleDetail.startTime).getTime() - 30 * 60 * 1000))
        let scheduledEndTime = this.$dateUtil.formatByDefault(new Date(new Date(result.visibleDetail.endTime).getTime() + 30 * 60 * 1000))
        result.detailedAnalysisTimeRange = [startTime, scheduledEndTime]
      }

      let params = {
        satelliteIds: [satelliteId],
        satelliteIdTleMap: satelliteIdTleMap,
        satelliteIdYawAngleMap: satelliteIdYawAngleMap,
        target: geojsonRewind({
          type: 'FeatureCollection',
          features: [result.geoJson]
        }),
        scheduledStartTime: result.detailedAnalysisTimeRange[0],
        scheduledEndTime: result.detailedAnalysisTimeRange[1]
      }

      /* 接口调用 */
      const promise = await OrekitModel.analyseAreaVisibility(params)
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(`目标“${result.name}”详细分析失败！原因：${promise.data.msg}`)
        this.loading.analysisLoadingMap[rowKey] = false
        return
      }

      let visibleDetails = promise.data.info[satelliteId]
      if (!visibleDetails.length) {
        result.isInvisible = true
        delete result.visibleDetail
      } else {
        result.isInvisible = false
        result.visibleDetail = visibleDetails[0]
      }
      result.isDetailedAnalysis = true
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
      this.repaintVisibleAreas()
      this.loading.analysisLoadingMap[rowKey] = false
    },
    /**
     * 显示数传任务规划页面
     */
    showTaskPlanningDialog () {
      let selectedData = this.getSelectedData()
      if (!selectedData.length) {
        this.$toastUtil.showErrorMessage('未选择数传任务对应的成像任务！')
        return
      }
      this.$refs.taskPlanningDialog.showDialog(selectedData.filter(e => e.type !== '数传任务'))
    },
    /**
     * 向finalList某数据之后插入新数据
     * @param data 新插入的数据
     */
    insertData (data) {
      let finalList = cloneDeep(this.finalList)

      /* 将数传任务关联的成像任务对象中赋值上关联的数传任务id */
      if (data.type === '数传任务') {
        data.associatedTasks.forEach(task => {
          let taskKey = task.key
          let imagingTask = finalList.find(e => e.key === taskKey)
          if (imagingTask.dataTransmissionTaskIds) {
            imagingTask.dataTransmissionTaskIds.add(data.taskDetail.id)
          } else {
            let idSet = new Set()
            idSet.add(data.taskDetail.id)
            imagingTask.dataTransmissionTaskIds = idSet
          }
        })
      }
      finalList.splice(0, 0, data) // 随便插入一个地方，会自动根据任务时间排序
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 显示任务设置页面
     */
    showSettingDialog (row) {
      if (row.type === '数传任务') {
        this.$EventBus.$emit('showDataTransmissionSetting', row.taskDetail)
      } else {
        this.$EventBus.$emit('showImagingTaskSetting', {
          key: row.key,
          startTime: row.taskDetail?.startTime || row.visibleDetail.startTime,
          endTime: row.taskDetail?.endTime || row.visibleDetail.endTime,
          description: row.description,
          yawAngle: row.yawAngle,
          pitchAngle: row.taskDetail?.pitchAngle || '',
          headingAngle: row.taskDetail?.headingAngle || '',
          settings: row.taskDetail?.settings
        })
      }
    },
    /**
     * 设定数传任务设置
     */
    onDataTransmissionSettingConfirmed (settings) {
      let { taskRow } = settings
      let finalList = cloneDeep(this.finalList)
      /* 查询对应数传任务 */
      let task = finalList.find(e => e?.taskDetail?.id === taskRow.id)
      /* 设置数传任务设置 */
      task.taskDetail.settings = settings
      task.visibleDetail.startTime = task.taskDetail.startTime = settings.taskRow.startTime
      task.visibleDetail.endTime = task.taskDetail.endTime = settings.taskRow.endTime
      task.visibleDetail.duration = task.taskDetail.duration = this.$dateUtil.duration(settings.taskRow.startTime, settings.taskRow.endTime)
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 设定成像任务设置
     */
    onImagingTaskSettingConfirmed (settings) {
      let { taskRow } = settings
      let finalList = cloneDeep(this.finalList)
      /* 查询对应成像任务 */
      let task = finalList.find(e => e.key === taskRow.key)
      /* 设置成像任务设置 */
      task.description = settings.taskRow.description
      task.yawAngle = settings.taskRow.yawAngle
      task.visibleDetail.startTime = settings.taskRow.startTime
      task.visibleDetail.endTime = settings.taskRow.endTime
      task.visibleDetail.duration = this.$dateUtil.duration(settings.taskRow.startTime, settings.taskRow.endTime)
      task.taskDetail = {
        settings: settings,
        startTime: task.visibleDetail.startTime,
        endTime: task.visibleDetail.endTime,
        duration: task.visibleDetail.duration,
        yawAngle: settings.taskRow.yawAngle,
        pitchAngle: settings.taskRow.pitchAngle,
        headingAngle: settings.taskRow.headingAngle
      }
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 通过EventBus对外暴露接口
     */
    registerOnEventBus () {
      this.$EventBus.$on('onDataTransmissionSettingConfirmed', (settings) => this.onDataTransmissionSettingConfirmed(settings))
      this.$EventBus.$on('onImagingTaskSettingConfirmed', (settings) => this.onImagingTaskSettingConfirmed(settings))
    },
    /**
     * 销毁EventBus中对外暴露的接口
     */
    destroyFromEventBus () {
      this.$EventBus.$off('onDataTransmissionSettingConfirmed')
      this.$EventBus.$off('onImagingTaskSettingConfirmed')
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      finalList: state => state.imagingPlanning.finalList
    }),
    getRowKey () {
      return function (row) {
        return row.key
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.analysis-final-result {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.select-tips {
  height: 40px;

  .tips-button {
    font-size: 12px;
  }
}

/deep/ .el-table {
  .cell {
    min-width: 35px !important;
  }

  .el-table__row td div {
    padding: 0 !important;
  }

  /* 已设置的任务 */
  .configured-task {
    background: #8FBC8F !important;
  }

  /* 冲突任务 */
  .conflicting-task {
    background: #FFA2A2 !important;
  }

  /* 隐藏成像任务的任务展开箭头 */
  .imaging-task .el-table__expand-icon {
    display: none;
  }

  /* 调整expandedCell样式 */
  .el-table__expanded-cell[class*=cell] {
    padding: 0 50px;
  }

  /* 数传关联成像任务展示样式 */
  .associated-tasks-block {
    display: flex;
    margin-bottom: 1px;

    .item {
      margin-right: 7.2%;

      &:nth-of-type(1) {
        margin-left: 24px;
      }
    }
  }

  .el-input-number {
    width: 105px !important;
  }
}
</style>
