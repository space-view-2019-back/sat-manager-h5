<!-- 初步分析页 -->
<template>
  <div
    class="analysis-detailed-result"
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
            style="width: 10px; height: 10px; background: #ffd69a; margin-right: 5px"
          />
          <div style="margin-right: 10px">未精密分析任务</div>
          <div
            style="
              width: 10px;
              height: 10px;
              background: #ffa2a2;
              margin-left: 10px;
              margin-right: 5px;
            "
          />
          <div style="margin-right: 10px">不可见/存在冲突任务</div>
        </div>

        <span class="tips-buttons">
          <el-button class="tips-button" type="text" @click="stepBack()">
            返回上步
          </el-button>
          <el-button class="tips-button" type="text" @click="removeResultBatch()">
            清除结果
          </el-button>
          <el-button class="tips-button" type="text" @click="saveResultBatch()">
            添加结果
          </el-button>
        </span>
      </template>
    </select-table-header>

    <!-- 表单数据 -->
    <ux-grid
      ref="detailedTable"
      size="small"
      :data="detailedList"
      :border="false"
      :height="table.height"
      show-overflow="tooltip"
      @selection-change="onSelectionChange"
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
      <ux-table-column align="center" type="checkbox" width="35"/>
      <ux-table-column align="center" type="index" title="序号" width="35"/>
      <ux-table-column align="center" field="type" title="类型" width="65"/>
      <ux-table-column
        align="center"
        title="结果名称"
        min-width="120"
        :edit-render="{ autofocus: '.el-input__inner' }"
      >
        <template v-slot="{ row }">
          {{ row.name }}
        </template>
        <template v-slot:edit="{ row }">
          <el-input v-model="row.name" @change="onNameChange($event, row)"/>
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="预计开始时间" width="120">
        <template slot-scope="{ row }">
          {{ row.visibleDetail ? `${row.visibleDetail.startTime}` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="预计结束时间" width="120">
        <template slot-scope="{ row }">
          {{ row.visibleDetail ? `${row.visibleDetail.endTime}` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="预计时长" width="80">
        <template slot-scope="{ row }">
          {{ row.visibleDetail ? `${row.visibleDetail.duration}秒` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="云量要求" width="60">
        <template slot-scope="{ row }">
          {{ row.cloudData || '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="云量" width="60">
        <template slot-scope="{ row }">
          {{
            row.visibleDetail && row.visibleDetail.cloudData
              ? `${row.visibleDetail.cloudData.cloud}%`
              : '-'
          }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="太阳高度角" width="95">
        <template slot-scope="{ row }">
          {{
            row.visibleDetail && row.visibleDetail.pointSolarInfo
              ? `${row.visibleDetail.pointSolarInfo.altitude}°`
              : '-'
          }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="侧摆要求" width="65">
        <template slot-scope="{ row }">
          {{ row.lateralSwingAngle ? `${row.lateralSwingAngle}°` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="侧摆角" width="105">
        <template slot-scope="{ row }">
          <div
            v-loading="loading.analysisLoadingMap[row.key]"
            element-loading-spinner="el-icon-loading"
            element-loading-background="rgba(0, 0, 0, 0)"
          >
            <el-input-number
              v-model="row.yawAngle"
              size="small"
              :precision="2"
              :step="1"
              :min="-50"
              :max="50"
              controls-position="right"
              @change="debounceHandleYawAngleChange(row)"
            />
          </div>
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="预估侧摆角" width="80">
        <template slot-scope="{ row }">
          {{ row.lateralSwingAngleRange }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="操作" width="130">
        <template slot-scope="{ row }">
          <el-button
            v-if="row.conflictResult && row.conflictResult.isConflicting"
            size="mini"
            type="text"
            @click="showConflictDetail(row)"
          >
            冲突结果
          </el-button>
          <el-button size="mini" type="text" @click="removeResult(row)">
            删除结果
          </el-button>
        </template>
      </ux-table-column>
    </ux-grid>

    <conflict-detail ref="conflictDetail"/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import SelectTableHeader from 'components/SelectTableHeader'
import ConflictDetail from '../ConflictDetail'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import OrekitModel from 'api/sat-space-dynamics/OrekitModel'
import globalFunction from 'utils/globalFunction'

export default {
  name: 'AnalysisDetailedResult',
  components: {
    SelectTableHeader,
    ConflictDetail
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
  async mounted () {
    this.getTableHeight()
    // 默认全选数据
    this.$refs.detailedTable.toggleAllSelection()
    // 检测圈次冲突
    await this.checkConflictBatch()
    // 逐条结果设置默认的侧摆角
    await this.setDefaultYawAngle()
  },
  beforeDestroy () {
    this.clearVisibleAreas()
  },
  methods: {
    onSelectionChange () {
      this.table.selectedNum = this.getSelectedData().length
      /* 选项变更时重绘可见区域 */
      this.repaintVisibleAreas()
    },
    onCellMouseEnter (row) {
      row.visibleAreaLeafletIds?.forEach((leafletId) => {
        this.$EventBus.$emit('highlightLayer', leafletId, true)
      })
    },
    onCellMouseLeave (row) {
      row.visibleAreaLeafletIds?.forEach((leafletId) => {
        this.$EventBus.$emit('highlightLayer', leafletId, false, {
          stroke: true,
          color: '#FF8F00',
          opacity: 0.5
        })
      })
    },
    getSelectedData () {
      return this.$refs.detailedTable.getCheckboxRecords()
    },
    removeResult (result) {
      /* 用于修复u-table中数据删除后getCheckboxRecords()时被删除数据依旧还在的bug */
      this.$refs.detailedTable.toggleRowSelection([
        {
          row: result,
          selected: false
        }
      ])

      let cloneDetailedList = cloneDeep(this.detailedList)
      let index = cloneDetailedList.findIndex((e) => e.key === result.key)
      if (index === -1) {
        return
      }
      this.clearVisibleAreas()

      /* 删除数据 */
      cloneDetailedList.splice(index, 1)
      store.commit('imagingPlanning/SET_DETAILED_LIST', cloneDetailedList)

      /* 数据变更后重绘可见区域图层 */
      this.onSelectionChange()
    },
    removeResultBatch () {
      let selectedResults = this.getSelectedData()
      selectedResults.forEach((result) => this.removeResult(result))
    },
    async saveResultBatch () {
      let selectedResults = this.getSelectedData()
      if (!selectedResults.length) {
        this.$toastUtil.showErrorMessage('请选择待保存结果！')
        return
      }

      /* 校验结果是否正常 */
      for (let result of selectedResults) {
        if (result.isInvisible) {
          this.$toastUtil.showErrorMessage(`结果“${result.name}”在当前侧摆角不可见！`)
          return
        }
        if (!result.isDetailedAnalysis) {
          this.$toastUtil.showErrorMessage(`结果“${result.name}”未进行精细分析！`)
          return
        }
        if (result.conflictResult?.isConflicting) {
          this.$toastUtil.showErrorMessage(`结果“${result.name}”存在冲突的成像任务！`)
          return
        }
      }

      store.commit('imagingPlanning/SET_FINAL_LIST', selectedResults)
      this.$EventBus.$emit('changeCurrentStep', 1)
    },
    stepBack () {
      this.$EventBus.$emit('changeCurrentStep', -1)
    },
    getTableHeight () {
      this.$nextTick(() => {
        this.table.height =
          document.getElementsByClassName('analysis-detailed-result')[0].offsetHeight - 40
      })
    },
    /**
     * 清除目标可见区域图层
     */
    clearVisibleAreas () {
      let detailedList = cloneDeep(this.detailedList)
      detailedList.forEach((result) => {
        result.visibleAreaLeafletIds?.forEach((leafletId) => {
          this.$EventBus.$emit('removeLayer', leafletId)
        })
        delete result.visibleAreaLeafletIds
      })
      store.commit('imagingPlanning/SET_DETAILED_LIST', detailedList)
    },
    /**
     * 重绘目标可见区域图层
     */
    repaintVisibleAreas () {
      this.clearVisibleAreas()
      /* 过滤出需要绘制可见区域的数据 */
      let paintKeys = this.getSelectedData().map((e) => e.key)
      /* 绘制可见区域 */
      this.$EventBus.$emit('paintDetailedVisibleAreas', paintKeys)
    },
    /**
     * 检测圈次冲突
     */
    async checkConflictBatch () {
      this.loading.conflictLoading = true
      /* 等待一会儿，等待图层绘制完毕 */
      await this.$threadUtil.sleep(1000)
      /* 封装冲突检测入参 */
      let detailedList = cloneDeep(this.detailedList)
      let params = []
      detailedList.forEach((detailedResult) => {
        if (!detailedResult.visibleDetail) {
          return
        }

        params.push({
          key: detailedResult.key,
          type: 3,
          satellite: this.satellite.id,
          startTime: detailedResult.visibleDetail.startTime,
          endTime: detailedResult.visibleDetail.endTime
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
      detailedList.forEach((detailedResult) => {
        detailedResult.conflictResult = keyConflictResultMap[detailedResult.key]
      })
      store.commit('imagingPlanning/SET_DETAILED_LIST', detailedList)
      this.loading.conflictLoading = false
    },
    markTask (data) {
      let row = data.row
      if (row.isInvisible) {
        return 'invisible-task'
      } else if (!row.isDetailedAnalysis) {
        return 'unanalyzed-task'
      } else if (row.conflictResult?.isConflicting) {
        return 'conflicting-task'
      }
      return ''
    },
    showConflictDetail (row) {
      this.$refs.conflictDetail.openDialog(row.conflictResult)
    },
    async setDefaultYawAngle () {
      this.detailedList.forEach(async row => {
        let yawAngleRange = row.lateralSwingAngleRange.replace('[', '').replace(']', '').split(',')
        let middleYawAngle = Math.ceil((parseFloat(yawAngleRange[0]) + parseFloat(yawAngleRange[1])) / 2)
        row.yawAngle = middleYawAngle
        await this.handleYawAngleChange(row)
      })
    },
    /**
     * 对侧摆角变更处理函数做防抖处理
     */
    debounceHandleYawAngleChange: globalFunction.debounce(function (row) {
      this.handleYawAngleChange(row)
    }, 400),
    /**
     * 侧摆角变更处理函数
     */
    async handleYawAngleChange (row) {
      const rowKey = row.key
      this.$set(this.loading.analysisLoadingMap, rowKey, true)
      let detailedList = cloneDeep(this.detailedList)
      let result = detailedList.find((e) => e.key === rowKey)

      const satelliteId = this.satellite.id

      /* 组装接口入参 */
      if (!result.detailedAnalysisTimeRange && result.visibleDetail) {
        let startTime = this.$dateUtil.formatByDefault(
          new Date(new Date(result.visibleDetail.startTime).getTime() - 60 * 1000)
        )
        let endTime = this.$dateUtil.formatByDefault(
          new Date(new Date(result.visibleDetail.endTime).getTime() + 60 * 1000)
        )
        result.detailedAnalysisTimeRange = [startTime, endTime]
      }

      const scheduledStartTime = result.detailedAnalysisTimeRange[0]
      const scheduledEndTime = result.detailedAnalysisTimeRange[1]
      /* 接口调用 */
      const promise = await OrekitModel.analyseAreaVisibility(
        satelliteId,
        result.yawAngle,
        result.geoJson,
        scheduledStartTime,
        scheduledEndTime
      )
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(
          `目标“${result.name}”详细分析失败！原因：${promise.data.msg}`
        )
        this.$set(this.loading.analysisLoadingMap, rowKey, false)
        return
      }

      let visibleDetails = promise.data.info[satelliteId]

      /* 重取一次Vuex中数据，防止在当前行数据分析过程中其他行数据发生了变化 */
      detailedList = cloneDeep(this.detailedList)
      result = detailedList.find((e) => e.key === rowKey)
      result.detailedAnalysisTimeRange = [scheduledStartTime, scheduledEndTime]

      /* 赋值 */
      if (!visibleDetails.length) {
        result.isInvisible = true
        delete result.visibleDetail
      } else {
        result.isInvisible = false
        result.visibleDetail = visibleDetails[0]
      }
      result.isDetailedAnalysis = true
      store.commit('imagingPlanning/SET_DETAILED_LIST', detailedList)
      this.repaintVisibleAreas()
      this.$set(this.loading.analysisLoadingMap, rowKey, false)
    },
    /**
     * 结果名称变更触发事件
     */
    onNameChange (newName, row) {
      row.visibleAreaLeafletIds?.forEach((leafletId) => {
        this.$EventBus.$emit('changePopup', leafletId, newName)
      })
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.missionPlanning.satellite,
      detailedList: (state) => state.imagingPlanning.detailedList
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
.analysis-detailed-result {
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

  /* 不可见任务 */
  .invisible-task {
    background: #ffa2a2 !important;
  }

  /* 未分析数据 */
  .unanalyzed-task {
    background: #ffd69a !important;
  }

  /* 冲突任务 */
  .conflicting-task {
    background: #ffa2a2 !important;
  }

  /* 细分析时loading样式 */
  .el-loading-spinner i {
    font-size: 22px;
    margin-top: 10px;
    margin-right: 21px;
  }

  .el-input-number {
    width: 105px !important;
  }
}
</style>
