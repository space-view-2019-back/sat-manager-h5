<!-- 初步分析页 -->
<template>
  <div
    class="analysis-final-result"
    v-loading="loading.conflictLoading"
    element-loading-text="正在进行任务冲突检测..."
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(255, 255, 255, 0.9)"
  >
    <!-- 当前已选中条目 -->
    <select-table-header class="select-tips">
      <template v-slot:content>
        <span>
          当前选中了
          <span class="color">{{ table.selectedNum }}</span>
          项
        </span>

        <div style="display: flex; align-items: center">
          <div
            style="width: 10px; height: 10px; background: #ffa2a2; margin-right: 5px"
          />
          <div style="margin-right: 10px">存在冲突任务</div>
          <div
            style="
              width: 10px;
              height: 10px;
              background: #8fbc8f;
              margin-left: 10px;
              margin-right: 5px;
            "
          />
          <div style="margin-right: 10px">完成设置任务</div>
        </div>

        <span class="tips-buttons">
          <el-button class="tips-button" type="text" @click="stepBack()">
            返回上步
          </el-button>
          <el-button class="tips-button" type="text" @click="removeResultBatch()">
            清除结果
          </el-button>
          <el-button class="tips-button" type="text" @click="showTaskPlanningDialog()">
            插入数传
          </el-button>
          <el-button class="tips-button" type="text" @click="saveResultBatch()">
            添加任务
          </el-button>
        </span>
      </template>
    </select-table-header>

    <!-- 表单数据 -->
    <ux-grid
      ref="finalTable"
      size="small"
      :data="finalList"
      :border="false"
      :height="table.height"
      show-overflow="tooltip"
      @selection-change="onSelectionChange()"
      @cell-mouse-enter="onCellMouseEnter"
      @cell-mouse-leave="onCellMouseLeave"
      :highlightCurrentRow="false"
      keep-source
      :checkboxConfig="{ checkField: getRowKey }"
      stripe
      beautify-table
      :row-class-name="markTask"
      :edit-config="{ trigger: 'click', mode: 'cell' }"
    >
      <ux-table-column width="35" type="expand">
        <template v-slot:content="{ row }">
          <template>
            <div>关联成像任务</div>
            <div
              class="associated-tasks-block"
              v-for="task in row.associatedTasks"
              :key="task.key"
            >
              <div class="item">
                <span>类型：</span>
                {{ task.type }}
              </div>
              <div class="item">
                <span>名称：</span>
                {{ task.name }}
              </div>
              <div class="item">
                <span>开始时间：</span>
                {{ task.visibleDetail.startTime }}
              </div>
              <div class="item">
                <span>结束时间：</span>
                {{ task.visibleDetail.endTime }}
              </div>
              <div class="item">
                <span>时长：</span>
                {{ task.visibleDetail.duration }}秒
              </div>
            </div>
          </template>
        </template>
      </ux-table-column>
      <ux-table-column align="center" type="checkbox" width="35" />
      <ux-table-column align="center" type="index" title="序号" width="45" />
      <ux-table-column align="center" field="type" title="类型" min-width="65" />
      <ux-table-column align="center" field="name" title="目标名称" min-width="100" />
      <ux-table-column
        align="center"
        title="预计开始时间"
        width="160"
        :edit-render="{ autofocus: '.el-input__inner' }"
      >
        <template v-slot="{ row }">
          <div class="result-time">
            <span>{{ row.visibleDetail.startTime }}</span>
            <el-input-number
              v-if="row.type !== '数传任务'"
              size="small"
              v-model="row.timeCounter"
              controls-position="right"
              @click.stop.native=""
              @change="changeResultTime(arguments, 'startTime', row)"
            />
          </div>
        </template>
        <template v-slot:edit="{ row }">
          <span v-if="row.type === '数传任务'">
            {{ row.visibleDetail.startTime }}
          </span>
          <el-date-picker
            v-else
            type="datetime"
            size="mini"
            v-model="row.visibleDetail.startTime"
            placeholder="开始时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            :clearable="false"
            @change="onResultTimeChange($event, 'startTime', row)"
          />
        </template>
      </ux-table-column>
      <ux-table-column
        align="center"
        title="预计结束时间"
        width="160"
        :edit-render="{ autofocus: '.el-input__inner' }"
      >
        <template v-slot="{ row }">
          <div class="result-time">
            <span>{{ row.visibleDetail.endTime }}</span>
            <el-input-number
              v-if="row.type !== '数传任务'"
              size="small"
              v-model="row.timeCounter"
              controls-position="right"
              @click.stop.native=""
              @change="changeResultTime(arguments, 'endTime', row)"
            />
          </div>
        </template>
        <template v-slot:edit="{ row }">
          <span v-if="row.type === '数传任务'">
            {{ row.visibleDetail.endTime }}
          </span>
          <el-date-picker
            v-else
            type="datetime"
            size="mini"
            v-model="row.visibleDetail.endTime"
            placeholder="开始时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            :clearable="false"
            @change="onResultTimeChange($event, 'endTime', row)"
          />
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="预计时长" min-width="100">
        <template slot-scope="{ row }">
          {{ `${row.visibleDetail.duration}秒` }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="太阳高度角" width="95">
        <template slot-scope="{ row }">
          {{
            row.visibleDetail.pointSolarInfo
              ? `${row.visibleDetail.pointSolarInfo.altitude}°`
              : '-'
          }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="侧摆角" width="105">
        <template slot-scope="{ row }">
          {{ row.yawAngle ? `${row.yawAngle}°` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="任务间隔" width="75">
        <template slot-scope="{ row }">
          {{ row.intervalTime ? `${row.intervalTime}分` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="操作" width="150">
        <template slot-scope="{ row }">
          <el-button size="mini" type="text" @click="removeResult(row)">
            删除任务
          </el-button>
          <el-button size="mini" type="text" @click="showSettingDialog(row)">
            详细设置
          </el-button>
        </template>
      </ux-table-column>
    </ux-grid>

    <task-planning-dialog ref="taskPlanningDialog" />
    <imaging-task-setting />
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import SelectTableHeader from 'components/SelectTableHeader'
import TaskPlanningDialog from './TaskPlanningDialog'
import ImagingTaskSetting from '../settingDialog/ImagingTaskSetting'
import OrekitModel from 'api/sat-space-dynamics/OrekitModel'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'
import ImagingTaskModel from 'api/sat-basic/ImagingTaskModel'
import dateUtil from 'utils/dateUtil'

export default {
  name: 'AnalysisFinalResult',
  components: {
    SelectTableHeader,
    TaskPlanningDialog,
    ImagingTaskSetting,
  },
  data() {
    return {
      table: {
        selectedNum: 0,
        height: 100,
        currentRow: null, // 当前正在操作的row
      },
      loading: {
        conflictLoading: false,
        analysisLoadingMap: {},
      },
      timeCounter: 0, // 计数器，用于单秒变更
    }
  },
  mounted() {
    this.registerOnEventBus()
    this.getTableHeight()
    /* 默认全选数据 */
    this.$refs.finalTable.toggleAllSelection()
    /* 检测圈次冲突 */
    this.checkConflictBatch()
  },
  beforeDestroy() {
    this.clearVisibleAreas()
    this.destroyFromEventBus()
  },
  methods: {
    onSelectionChange() {
      this.table.selectedNum = this.getSelectedData().length
      /* 选项变更时重绘可见区域 */
      this.repaintVisibleAreas()
    },
    onCellMouseEnter(row) {
      row.visibleAreaLeafletIds?.forEach((leafletId) => {
        this.$EventBus.$emit('highlightLayer', leafletId, true)
      })
    },
    onCellMouseLeave(row) {
      row.visibleAreaLeafletIds?.forEach((leafletId) => {
        this.$EventBus.$emit('highlightLayer', leafletId, false, {
          stroke: true,
          color: '#FF8F00',
          opacity: 0.5,
        })
      })
    },
    getSelectedData() {
      return this.$refs.finalTable.getCheckboxRecords()
    },
    removeResult(result) {
      /* 用于修复u-table中数据删除后getCheckboxRecords()时被删除数据依旧还在的bug */
      this.$refs.finalTable.toggleRowSelection([
        {
          row: result,
          selected: false,
        },
      ])

      let cloneFinalList = cloneDeep(this.finalList)
      let index = cloneFinalList.findIndex((e) => e.key === result.key)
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
    removeResultBatch() {
      let selectedResults = this.getSelectedData()
      selectedResults.forEach((result) => this.removeResult(result))
    },
    async saveResultBatch() {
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
        .filter((e) => e.type === '数传任务')
        .forEach((result) => {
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
            imagingTaskIds: result.associatedTasks.map((e) => e.key).join(','),
            minElevation: taskDetail.minElevation,
            maxElevation: taskDetail.maxElevation,
            codeRate: result.visibleDetail.codeRate,
          }
          dataTransmissionTaskParams.push({
            presetId: taskDetail.id,
            isNeedInstruction: !!settings?.instructionTemplate,
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            dataTransmissionTask: task,
          })
        })
      let dataTransmissionPromise = await DataTransmissionTaskModel.saveBatch(
        dataTransmissionTaskParams
      )

      /* 成像任务归类入库 */
      let imagingTaskParams = []
      selectedResults
        .filter((e) => e.type !== '数传任务')
        .forEach((result) => {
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
            dataTransmissionTaskIds: result.dataTransmissionTaskIds
              ? Array.from(result.dataTransmissionTaskIds).join(',')
              : undefined,
            demandId: result.demandDetail?.id,
          }
          imagingTaskParams.push({
            presetId: result.key,
            isNeedInstruction: !!settings?.instructionTemplate,
            instructionTemplate: settings?.instructionTemplate,
            templateOptions: settings?.templateUserOptions,
            imagingTask: task,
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
    stepBack() {
      this.$EventBus.$emit('changeCurrentStep', -1)
    },
    getTableHeight() {
      this.$nextTick(() => {
        this.table.height =
          document.getElementsByClassName('analysis-final-result')[0].offsetHeight - 40
      })
    },
    /**
     * 清除目标可见区域图层
     */
    clearVisibleAreas() {
      let finalList = cloneDeep(this.finalList)
      finalList.forEach((result) => {
        result.visibleAreaLeafletIds?.forEach((leafletId) => {
          this.$EventBus.$emit('removeLayer', leafletId)
        })
        delete result.visibleAreaLeafletIds
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 重绘目标可见区域图层
     */
    repaintVisibleAreas() {
      this.clearVisibleAreas()
      /* 过滤出需要绘制可见区域的数据 */
      let paintKeys = this.getSelectedData().map((e) => e.key)
      /* 绘制可见区域 */
      this.$EventBus.$emit('paintFinalVisibleAreas', paintKeys)
    },
    /**
     * 检测圈次冲突
     */
    async checkConflictBatch() {
      this.loading.conflictLoading = true
      /* 等待一会儿，等待图层绘制完毕 */
      await this.$threadUtil.sleep(1000)
      /* 封装冲突检测入参 */
      let finalList = cloneDeep(this.finalList)
      let params = []
      finalList.forEach((result) => {
        if (!result.visibleDetail || result.type === '数传任务') {
          return
        }

        params.push({
          key: result.key,
          type: 3,
          satellite: this.satellite.id,
          startTime: result.visibleDetail.startTime,
          endTime: result.visibleDetail.endTime,
        })
      })

      let promise = await TaskPlanModel.checkConflictBatch(params)
      if (!promise.data.status) {
        this.loading.conflictLoading = false
        this.$toastUtil.showErrorMessage(
          `结果任务冲突检测失败！原因：${promise.data.msg}`
        )
      }

      let keyConflictResultMap = promise.data.info
      finalList.forEach((detailedResult) => {
        detailedResult.conflictResult = keyConflictResultMap[detailedResult.key]
      })
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
      this.loading.conflictLoading = false
    },
    markTask(data) {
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
    showConflictDetail(row) {
      this.$refs.conflictDetail.openDialog(row.conflictResult)
    },
    /**
     * 显示数传任务规划页面
     */
    showTaskPlanningDialog() {
      let selectedData = this.getSelectedData()
      if (!selectedData.length) {
        this.$toastUtil.showErrorMessage('未选择数传任务对应的成像任务！')
        return
      }
      this.$refs.taskPlanningDialog.showDialog(
        selectedData.filter((e) => e.type !== '数传任务')
      )
    },
    /**
     * 向finalList某数据之后插入新数据
     * @param data 新插入的数据
     */
    insertData(data) {
      let finalList = cloneDeep(this.finalList)

      /* 将数传任务关联的成像任务对象中赋值上关联的数传任务id */
      if (data.type === '数传任务') {
        data.associatedTasks.forEach((task) => {
          let taskKey = task.key
          let imagingTask = finalList.find((e) => e.key === taskKey)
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
    showSettingDialog(row) {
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
          settings: row.taskDetail?.settings,
        })
      }
    },
    /**
     * 设定数传任务设置
     */
    onDataTransmissionSettingConfirmed(settings) {
      let { taskRow } = settings
      let finalList = cloneDeep(this.finalList)
      /* 查询对应数传任务 */
      let task = finalList.find((e) => e?.taskDetail?.id === taskRow.id)
      /* 设置数传任务设置 */
      task.taskDetail.settings = settings
      task.visibleDetail.startTime = task.taskDetail.startTime =
        settings.taskRow.startTime
      task.visibleDetail.endTime = task.taskDetail.endTime = settings.taskRow.endTime
      task.visibleDetail.codeRate = task.taskDetail.codeRate = settings.template.codeRate
      task.visibleDetail.duration = task.taskDetail.duration = dateUtil.duration(
        settings.taskRow.startTime,
        settings.taskRow.endTime
      )
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 设定成像任务设置
     */
    onImagingTaskSettingConfirmed(settings) {
      let { taskRow } = settings
      let finalList = cloneDeep(this.finalList)
      /* 查询对应成像任务 */
      let task = finalList.find((e) => e.key === taskRow.key)
      /* 设置成像任务设置 */
      task.description = settings.taskRow.description
      task.yawAngle = settings.taskRow.yawAngle
      task.visibleDetail.startTime = settings.taskRow.startTime
      task.visibleDetail.endTime = settings.taskRow.endTime
      task.visibleDetail.duration = dateUtil.duration(
        settings.taskRow.startTime,
        settings.taskRow.endTime
      )
      task.taskDetail = {
        settings: settings,
        startTime: task.visibleDetail.startTime,
        endTime: task.visibleDetail.endTime,
        duration: task.visibleDetail.duration,
        yawAngle: settings.taskRow.yawAngle,
        pitchAngle: settings.taskRow.pitchAngle,
        headingAngle: settings.taskRow.headingAngle,
      }
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
    },
    /**
     * 结果预计开始时间/结束时间改变触发事件
     * @param newTime 新设置的时间
     * @param type 改变的是预计开始时间还是预计结束时间，startTime/endTime
     * @param row 触发事件的当前行
     */
    async onResultTimeChange(newTime, type, row) {
      const rowKey = row.key
      let finalList = cloneDeep(this.finalList)
      let task = finalList.find((e) => e.key === rowKey)
      let durationSec = dateUtil.duration(
        row.visibleDetail.startTime,
        row.visibleDetail.endTime
      )
      task.visibleDetail.duration = durationSec
      if (durationSec <= 0) {
        this.$toastUtil.showErrorMessage(`任务${row.name}预计任务时长为负！`)
        return
      }

      /* 删除旧可见数据 */
      delete task.visibleDetail.startArea
      delete task.visibleDetail.startAreaGeoJson
      delete task.visibleDetail.endArea
      delete task.visibleDetail.endAreaGeoJson
      delete task.visibleDetail.visibleArea
      delete task.visibleDetail.visibleAreaGeoJson

      /* 获取新可见数据 */
      const satelliteId = this.satellite.id
      // 生成 satelliteIdTleMap和satelliteIdYawAngleMap
      let satelliteIdYawAngleMap = {}
      satelliteIdYawAngleMap[satelliteId] = task.yawAngle
      let params = {
        satelliteIds: [satelliteId],
        satelliteIdYawAngleMap: satelliteIdYawAngleMap,
        scheduledStartTime: row.visibleDetail.startTime,
        scheduledEndTime: row.visibleDetail.endTime,
        intervalSecond: 5,
      }
      // 接口调用
      const promise = await OrekitModel.analyseFovTrack(params)
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(
          `目标“${task.name}”轨迹分析失败！原因：${promise.data.msg}`
        )
        return
      }
      task.visibleDetail.visibleAreaGeoJson = promise.data.info[satelliteId]
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
      this.repaintVisibleAreas()
    },
    /**
     * 单秒更变任务预计开始时间
     */
    changeResultTime(args, type, row) {
      const newVal = args[0]
      const oldVal = args[1] || 0
      const isIncrease = newVal > oldVal // 是否增加时间

      let finalList = cloneDeep(this.finalList)
      let task = finalList.find((e) => e.key === row.key)
      let plusSec = isIncrease ? 1 : -1
      task.visibleDetail[type] = dateUtil.plusSecond(
        task.visibleDetail[type],
        plusSec,
        'string'
      )
      store.commit('imagingPlanning/SET_FINAL_LIST', finalList)
      this.onResultTimeChange(task.visibleDetail[type], type, row)
    },
    /**
     * 通过EventBus对外暴露接口
     */
    registerOnEventBus() {
      this.$EventBus.$on('onDataTransmissionSettingConfirmed', (settings) =>
        this.onDataTransmissionSettingConfirmed(settings)
      )
      this.$EventBus.$on('onImagingTaskSettingConfirmed', (settings) =>
        this.onImagingTaskSettingConfirmed(settings)
      )
    },
    /**
     * 销毁EventBus中对外暴露的接口
     */
    destroyFromEventBus() {
      this.$EventBus.$off('onDataTransmissionSettingConfirmed')
      this.$EventBus.$off('onImagingTaskSettingConfirmed')
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.missionPlanning.satellite,
      finalList: (state) => state.imagingPlanning.finalList,
    }),
    getRowKey() {
      return function (row) {
        return row.key
      }
    },
  },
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

::v-deep .elx-table {
  .elx-cell {
    padding: 0 !important;
  }

  .col--expand .elx-cell {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* 已设置的任务 */
  .configured-task {
    background: #8fbc8f !important;
  }

  /* 冲突任务 */
  .conflicting-task {
    background: #ffa2a2 !important;
  }

  /* 隐藏成像任务的任务展开箭头 */
  .imaging-task .elx-table--expanded {
    display: none;
  }

  /* 调整expandedCell样式 */
  .el-table__expanded-cell[class*='cell'] {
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

  /* 任务预计开始/结束时间展示样式 */
  .result-time {
    display: flex;
    align-items: center;
    justify-content: space-around;

    .el-input-number {
      width: 32px !important;
      height: 30px;

      .el-input-number__decrease,
      .el-input-number__increase {
        border: unset;
        line-height: 12px;
      }

      .el-input {
        display: none;
      }
    }
  }

  /* 调整时间选择器样式 */
  .el-date-editor {
    width: unset;

    .el-input__prefix {
      display: none;
    }

    .el-input__inner {
      text-align: center;
      padding: 0;
    }
  }

  .el-input-number {
    width: 105px !important;
  }
}
</style>
