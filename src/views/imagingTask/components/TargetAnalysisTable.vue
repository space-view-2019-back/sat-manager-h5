<template>
  <div
    class="target-analysis-table"
    v-loading="conflictLoading"
    element-loading-text="正在进行任务冲突检测..."
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(255, 255, 255, 0.9)"
  >
    <vxe-table
      ref="xTable"
      :data="roughList"
      align="center"
      :height="252"
      show-overflow
      border="none"
      highlight-hover-row
      :row-config="{ height: 48, isHover: true, useKey: true, keyField: 'key' }"
      @cell-mouseenter="cellMouseenterEvent"
      @cell-mouseleave="cellMouseleaveEvent"
      @cell-dblclick="cellDBLClickEvent"
      @edit-closed="editClosedEvent"
      @checkbox-all="selectAllEvent"
      @checkbox-change="selectChangeEvent"
      :tooltip-config="{}"
      :edit-config="{ trigger: 'click', mode: 'cell', showIcon: false }"
      :row-class-name="getRowClassName"
    >
      <vxe-column type="expand" width="40" fixed="left">
        <template #content="{ row }">
          <div class="expand-wrapper">
            <div class="expand-wrapper-title">关联成像任务</div>
            <el-descriptions
              :column="5"
              size="mini"
              border
              v-for="item in row.associatedTasks"
              :key="item.key"
            >
              <el-descriptions-item label="类型">
                {{ item.type }}
              </el-descriptions-item>
              <el-descriptions-item label="名称">
                {{ item.name }}
              </el-descriptions-item>
              <el-descriptions-item label="开始时间">
                {{ item.visibleDetail.startTime }}
              </el-descriptions-item>
              <el-descriptions-item label="结束时间">
                {{ item.visibleDetail.endTime }}
              </el-descriptions-item>
              <el-descriptions-item label="时长">
                {{ item.visibleDetail.duration }}s
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </template>
      </vxe-column>
      <vxe-column type="checkbox" width="60"></vxe-column>
      <vxe-column type="seq" title="序号" width="80"></vxe-column>
      <vxe-column
        field="name"
        min-width="120"
        :edit-render="{ autofocus: '.vxe-input--inner' }"
      >
        <template #header>
          <span style="margin-right: 4px">结果名称</span>
          <svg-icon icon="pencil" :width="12" :height="12" />
        </template>
        <template #edit="{ row }">
          <vxe-input v-model="row.name" type="text"></vxe-input>
        </template>
      </vxe-column>
      <vxe-column title="优先级" width="65">
        <template #default="{ row }">
          {{ row.priority || '-' }}
        </template>
      </vxe-column>
      <vxe-column title="预计开始时间" min-width="182">
        <template #default="{ row }">
          <div class="time-change" v-if="row.taskType === '成像任务'">
            <el-date-picker
              size="small"
              class="el-date-picker-dark el-date-picker-hidden-icon"
              popper-class="time-popover-date-picker-dark"
              v-model="row.visibleDetail.startTime"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
              placeholder="选择日期时间"
              @change="changeTime($event, row)"
            >
            </el-date-picker>
            <div class="time-change-btns" v-loading="loadingMap[row.key]">
              <el-button
                type="text"
                icon="el-icon-arrow-up"
                @click.stop="changeSecond(row, 'startTime', 'plus')"
              ></el-button>
              <el-button
                type="text"
                icon="el-icon-arrow-down"
                @click.stop="changeSecond(row, 'startTime', 'minus')"
              ></el-button>
            </div>
          </div>
          <div v-else>{{ row.visibleDetail.startTime || '-' }}</div>
        </template>
      </vxe-column>
      <vxe-column title="预计结束时间" min-width="182">
        <template #default="{ row }">
          <div class="time-change" v-if="row.taskType === '成像任务'">
            <el-date-picker
              size="small"
              class="el-date-picker-dark el-date-picker-hidden-icon"
              popper-class="time-popover-date-picker-dark"
              v-model="row.visibleDetail.endTime"
              type="datetime"
              value-format="yyyy-MM-dd HH:mm:ss"
              placeholder="选择日期时间"
              @change="changeTime($event, row)"
            >
            </el-date-picker>
            <div class="time-change-btns" v-loading="loadingMap[row.key]">
              <el-button
                type="text"
                icon="el-icon-arrow-up"
                @click.stop="changeSecond(row, 'endTime', 'plus')"
              ></el-button>
              <el-button
                type="text"
                icon="el-icon-arrow-down"
                @click.stop="changeSecond(row, 'endTime', 'minus')"
              ></el-button>
            </div>
          </div>
          <div v-else>{{ row.visibleDetail.endTime || '-' }}</div>
        </template>
      </vxe-column>
      <vxe-column title="预计时长" min-width="100">
        <template #default="{ row }"> {{ row.visibleDetail.duration }}秒 </template>
      </vxe-column>
      <vxe-column title="升降轨" min-width="120">
        <template #default="{ row }">
          {{ row.visibleDetail.ascendingFlag ? '升轨' : '降轨' }}
        </template>
      </vxe-column>
      <vxe-column title="云量要求 (%)" min-width="85">
        <template #default="{ row }">
          {{ row.cloudData || '-' }}
        </template>
      </vxe-column>
      <vxe-column title="云量 (%)" min-width="75">
        <template #default="{ row }">
          {{
            row.visibleDetail.cloudData ? `${row.visibleDetail.cloudData.cloud}%` : '-'
          }}
        </template>
      </vxe-column>
      <vxe-column title="开始太阳高度角" min-width="95" field="startAltitude">
        <template #default="{ row }"> {{ row.startAltitude || '-' }} </template>
      </vxe-column>
      <vxe-column title="结束太阳高度角" min-width="95" field="endAltitude">
        <template #default="{ row }"> {{ row.endAltitude || '-' }} </template>
      </vxe-column>
      <vxe-column title="侧摆要求" min-width="95">
        <template #default="{ row }"> {{ row.sideSwayRequire || '-' }} </template>
      </vxe-column>
      <vxe-column min-width="150" title="侧摆角">
        <template #default="{ row }">
          <div
            v-if="row.taskType === '成像任务'"
            class="el-input-number-container"
            v-loading="loadingMap[row.key]"
          >
            <el-input-number
              v-model="row.yawAngle"
              size="small"
              :precision="2"
              :step="1"
              :min="-50"
              :max="50"
              element-loading-spinner="el-icon-loading"
              element-loading-background="rgba(0, 0, 0, 0)"
              @change="debounceHandleYawAngleChange(row)"
            />
          </div>
        </template>
      </vxe-column>
      <vxe-column field="lateralSwingAngleRange" title="预估侧摆角" width="80" />
      <vxe-column title="操作" min-width="140">
        <template #default="{ row }">
          <el-popconfirm
            icon="el-icon-info"
            icon-color="red"
            title="确定删除吗？"
            @confirm="removeResult(row)"
          >
            <el-button slot="reference" size="mini" type="text" class="def-default">
              删除
            </el-button>
          </el-popconfirm>
          <el-button
            size="mini"
            type="text"
            class="def-primary"
            @click="showSettingDialog(row)"
          >
            配置
          </el-button>
          <el-button size="mini" type="text" class="def-primary"> 导出 </el-button>
        </template>
      </vxe-column>
    </vxe-table>
    <!-- 成像任务设置 -->
    <ImagingTaskSetting />
    <!-- 数传详情 -->
    <DataTransmissionTaskSetting />
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep, debounce, throttle } from 'lodash'
import OrekitModel from 'api/sat-space-dynamics/OrekitModel'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import ImagingTaskSetting from './ImagingTaskSetting.vue'
import DataTransmissionTaskSetting from './DataTransmissionTaskSetting.vue'
import { calculatePolygonCoordinates, cartesianToDegrees } from 'utils/cesiumUtil'

export default {
  components: { ImagingTaskSetting, DataTransmissionTaskSetting },
  data() {
    return {
      loadingMap: {},
      conflictLoading: false,
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      roughList: (state) => state.imagingPlanning.roughList,
    }),
  },
  methods: {
    cellMouseenterEvent({ row }) {
      this.$EventBus.$emit('enterVisibleArea', row)
    },
    cellMouseleaveEvent({ row }) {
      this.$EventBus.$emit('leaveVisibleArea', row)
    },
    cellDBLClickEvent({ row }) {},
    editClosedEvent({ row, column }) {
      const field = column.field
      const cellValue = row[field]
      const key = row.key
      const oldCell = this.roughList.find((e) => e.key === key)
      if (cellValue === oldCell[field]) return
      oldCell[field] = cellValue
      const roughList = cloneDeep(this.roughList)
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    async changeTime(_, row) {
      await this.changeSecond(row, null, 'changeTime')
    },
    /**
     * 结果预计开始时间/结束时间改变触发事件
     * @param row 行数据
     * @param field 改变的是预计开始时间还是预计结束时间，startTime/endTime
     * @param type 增加还是减少或修改时间，plus/minus/changeTime
     */
    async changeSecond(row, field, type) {
      if (row.yawAngle === undefined) {
        this.$toastUtil.showErrorMessage(`任务${row.name}未配置侧摆角！`)
        return
      }
      this.$set(this.loadingMap, row.key, true)
      const roughList = cloneDeep(this.roughList)
      const findRow = roughList.find((e) => e.key === row.key)
      if (type === 'changeTime') {
        // 修改时间时，双向绑定，startTime和endTime已自动更新
      } else {
        const secToPlus = type === 'plus' ? 1 : -1
        const time = findRow.visibleDetail[field]
        const newTime = this.$dateUtil.plusSecond(time, secToPlus, 'string')
        findRow.visibleDetail[field] = newTime
      }

      let durationSec = this.$dateUtil.duration(
        findRow.visibleDetail.startTime,
        findRow.visibleDetail.endTime
      )
      findRow.visibleDetail.duration = durationSec
      if (durationSec <= 0) {
        this.$toastUtil.showErrorMessage(`任务${row.name}预计任务时长不能小于或等于0！`)
        this.$set(this.loadingMap, row.key, false)
        return
      }
      // 接口调用
      const promise = await OrekitModel.analyseFovTrack(
        this.satellite.id,
        row.yawAngle,
        row.visibleDetail.startTime,
        row.visibleDetail.endTime
      )
      if (!promise.data.status) {
        this.$set(this.loadingMap, row.key, false)
        return
      }
      delete findRow.visibleDetailChild.startAreaGeoJson
      delete findRow.visibleDetailChild.endAreaGeoJson
      delete findRow.visibleDetailChild.visibleAreaGeoJson
      findRow.visibleDetailChild.visibleAreaGeoJson = promise.data.info
      // 删除entityChildIds
      findRow.entityChildIds?.forEach((id) => {
        this.$EventBus.$emit('removeEntityById', id)
      })
      findRow.entityChildIds = []
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      // 绘制新的visibleAreaGeoJson区域
      this.$EventBus.$emit('paintRoughChildVisibleAreas', [row.key], true)
      this.$set(this.loadingMap, row.key, false)
    },
    removeResult(e) {
      this.$EventBus.$emit('removeRoughVisibleAreaAndRow', e)
    },
    selectAllEvent({ checked }) {
      if (this.roughList.length === 0) return
      const keys = this.roughList.map((e) => e.key)
      if (checked) {
        this.$EventBus.$emit('paintRoughVisibleAreas', keys)
        this.$EventBus.$emit('paintRoughChildVisibleAreas', keys)
      } else {
        this.$EventBus.$emit('removeRoughVisibleAreas', keys)
      }
    },
    /**
     * 选择框勾选事件，只删除和新增entity，改变表格数据的entityIds和entityChildIds
     */
    selectChangeEvent({ checked, row }) {
      // 数传任务不进行处理
      if (row.taskType === '数传任务') return

      if (checked) {
        this.$EventBus.$emit('paintRoughVisibleAreas', [row.key])
        this.$EventBus.$emit('paintRoughChildVisibleAreas', [row.key])
      } else {
        this.$EventBus.$emit('removeRoughVisibleAreas', [row.key])
      }
    },
    /**
     * 清除目标可见区域图层
     */
    clearVisibleDetailChild(updateRoughList = true) {
      let roughList = cloneDeep(this.roughList)
      roughList.forEach((result) => {
        result.entityChildIds?.forEach((id) => {
          this.$EventBus.$emit('removeEntityById', id)
        })
        delete result.entityChildIds
      })
      if (updateRoughList) {
        store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      }
    },
    /**
     * 对侧摆角变更处理函数做防抖处理
     */
    debounceHandleYawAngleChange: throttle(function (row) {
      this.handleYawAngleChange(row)
    }, 400),
    /**
     * 侧摆角变更处理函数
     */
    async handleYawAngleChange(row) {
      if (row.yawAngle === undefined) {
        this.$message.error('侧摆角不能为空')
        return
      }

      const rowKey = row.key
      this.$set(this.loadingMap, rowKey, true)
      let roughList = cloneDeep(this.roughList)
      let result = roughList.find((e) => e.key === rowKey)

      const satelliteId = this.satellite.id

      if (!result.detailedAnalysisTimeRange && result.visibleDetail) {
        const startTime = this.$dateUtil.formatByDefault(
          new Date(new Date(result.visibleDetail.startTime).getTime() - 60 * 1000)
        )
        const endTime = this.$dateUtil.formatByDefault(
          new Date(new Date(result.visibleDetail.endTime).getTime() + 60 * 1000)
        )
        result.detailedAnalysisTimeRange = [startTime, endTime]
      }

      const scheduledStartTime = result.detailedAnalysisTimeRange[0]
      const scheduledEndTime = result.detailedAnalysisTimeRange[1]
      const geoJson = this.getGeoJson(result)
      const promise = await OrekitModel.analyseAreaVisibility(
        satelliteId,
        result.yawAngle,
        geoJson,
        scheduledStartTime,
        scheduledEndTime
      )
      if (!promise.data.status) {
        this.$set(this.loadingMap, rowKey, false)
        return
      }

      let visibleDetails = promise.data.info[satelliteId]

      /* 重取一次Vuex中数据，防止在当前行数据分析过程中其他行数据发生了变化 */
      roughList = cloneDeep(this.roughList)
      result = roughList.find((e) => e.key === rowKey)

      if (!visibleDetails.length) {
        result.isInvisible = true
        result.visibleDetailChild = null
        this.$message.error('该区域在指定时间范围内不可见')
      } else {
        result.isInvisible = false
        result.visibleDetailChild = visibleDetails[0]
      }
      result.isDetailedAnalysis = true
      this.$message.success('精细分析完成！')
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      this.repaintVisibleAreas()
      this.$set(this.loadingMap, rowKey, false)
    },
    /**
     * 重绘目标可见区域图层
     */
    repaintVisibleAreas() {
      this.clearVisibleDetailChild()
      /* 过滤出需要绘制可见区域的数据 */
      const checkedList = this.$refs.xTable.getCheckboxRecords()
      let paintKeys = checkedList.map((e) => e.key)
      /* 绘制可见区域 */
      this.$EventBus.$emit('paintRoughChildVisibleAreas', paintKeys)
    },
    getGeoJson(target) {
      let positions = []
      if (target.type === 'point') {
        const { longitude, latitude } = cartesianToDegrees(target.positions)
        positions = calculatePolygonCoordinates(longitude, latitude, 10, true)
      } else {
        target.positions.forEach((cartesian3) => {
          const { longitude, latitude } = cartesianToDegrees(cartesian3)
          positions.push([longitude, latitude])
        })
      }
      const geoJson = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [positions],
        },
      }
      return geoJson
    },
    showSettingDialog(row) {
      if (row.taskType === '数传任务') {
        // 只有插入数传之后，才会变成数传任务
        this.$EventBus.$emit('showDataTransmissionSetting', row.taskDetail)
      } else {
        this.$EventBus.$emit('showImagingTaskSetting', {
          key: row.key,
          startTime: row.visibleDetail.startTime,
          endTime: row.visibleDetail.endTime,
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
      let roughList = cloneDeep(this.roughList)
      /* 查询对应数传任务 */
      let task = roughList.find((e) => e?.taskDetail?.id === taskRow.id)
      /* 设置数传任务设置 */
      task.taskDetail.settings = settings
      task.visibleDetail.startTime = task.taskDetail.startTime =
        settings.taskRow.startTime
      task.visibleDetail.endTime = task.taskDetail.endTime = settings.taskRow.endTime
      task.visibleDetail.codeRate = task.taskDetail.codeRate = settings.template.codeRate
      task.visibleDetail.duration = task.taskDetail.duration = this.$dateUtil.duration(
        settings.taskRow.startTime,
        settings.taskRow.endTime
      )
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    /**
     * 设定成像任务设置
     */
    onImagingTaskSettingConfirmed(settings) {
      let { taskRow } = settings
      let roughList = cloneDeep(this.roughList)
      /* 查询对应成像任务 */
      let task = roughList.find((e) => e.key === taskRow.key)
      /* 设置成像任务设置 */
      task.description = settings.taskRow.description
      task.taskDetail = {
        settings: settings,
        startTime: task.visibleDetail.startTime,
        endTime: task.visibleDetail.endTime,
        duration: task.visibleDetail.duration,
        yawAngle: settings.taskRow.yawAngle,
        pitchAngle: settings.taskRow.pitchAngle,
        headingAngle: settings.taskRow.headingAngle,
      }
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    getRowClassName({ row }) {
      let classNames = []
      if (row.taskType !== '数传任务') {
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
    /**
     * 检测圈次冲突
     * @param { '成像任务'|'数传任务' } taskType 任务类型
     */
    async checkConflictBatch(taskType) {
      this.conflictLoading = true
      /* 等待一会儿，等待图层绘制完毕 */
      await this.$threadUtil.sleep(1000)
      /* 封装冲突检测入参 */
      let roughList = cloneDeep(this.roughList)
      let params = []
      roughList.forEach((result) => {
        if (!result.visibleDetail) {
          return
        }
        if (result.taskType === taskType) {
          params.push({
            key: result.key,
            type: 3,
            satellite: this.satellite.id,
            startTime: result.visibleDetail.startTime,
            endTime: result.visibleDetail.endTime,
          })
        }
      })
      if (params.length === 0) {
        this.conflictLoading = false
        return
      }

      let promise = await TaskPlanModel.checkConflictBatch(params)

      let keyConflictResultMap = promise.data.info
      roughList.forEach((detailedResult) => {
        detailedResult.conflictResult = keyConflictResultMap[detailedResult.key]
      })
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      this.conflictLoading = false
    },
  },
  mounted() {
    this.$EventBus.$on('onDataTransmissionSettingConfirmed', (settings) =>
      this.onDataTransmissionSettingConfirmed(settings)
    )
    this.$EventBus.$on('onImagingTaskSettingConfirmed', (settings) =>
      this.onImagingTaskSettingConfirmed(settings)
    )
    /* 检测圈次冲突 */
    this.checkConflictBatch('成像任务')
    this.$EventBus.$on('checkConflictBatch', this.checkConflictBatch)
  },
  beforeDestroy() {
    this.$EventBus.$off('onDataTransmissionSettingConfirmed')
    this.$EventBus.$off('onImagingTaskSettingConfirmed')
    this.$EventBus.$off('checkConflictBatch')
  },
}
</script>

<style lang="scss" scoped>
.target-analysis-table {
  .vxe-table {
    :deep(.el-input__inner) {
      color: #fff;
      font-size: 12px;
      background-color: #141414;
      border-color: #969899 !important;
      &:hover {
        border-color: lighten(#969899, 10%) !important;
      }
    }
    :deep(.el-input-number__decrease),
    :deep(.el-input-number__increase) {
      background-color: #141414;
      color: #606266;
      border-color: #969899;
    }
    :deep(.el-input-number-container),
    :deep(.time-change-btns) {
      .el-loading-spinner {
        padding-top: 4px;
        .circular {
          width: 32px;
          height: 32px;
        }
      }
    }
    .time-change {
      position: relative;
      width: 100%;
      .time-change-btns {
        position: absolute;
        right: 4px;
        top: 2px;
        width: 32px;
        margin-left: 4px;
        .el-button {
          display: block;
          margin: 0;
          padding: 0px 10px;
          color: #606266;
          background-color: #333435;
          border-radius: 0;
          font-size: 12px;
          &:hover {
            color: #fff;
          }
          &:nth-child(1) {
            border-top-left-radius: 4px;
            border-top-right-radius: 4px;
            margin-bottom: 2px;
          }
          &:nth-child(2) {
            border-bottom-left-radius: 4px;
            border-bottom-right-radius: 4px;
          }
        }
      }
    }
    .vxe-cell {
      .vxe-cell--title {
        color: #fff;
        font-size: 12px;
      }
    }
    :deep(.expand-wrapper) {
      padding: 4px 8px;
      .expand-wrapper-title {
        color: #fff;
        font-size: 12px;
        margin-bottom: 4px;
      }
      .el-descriptions {
        &:nth-child(n + 1) {
          margin-top: -1px;
        }
        .el-descriptions__body,
        table {
          background-color: transparent !important;
          .el-descriptions-item__cell {
            color: #fff;
            background-color: transparent !important;
            border-color: #565656 !important;
          }
        }
      }
    }
    :deep(.vxe-table--expanded) {
      .vxe-table--expand-btn {
        color: #fff !important;
      }
    }
    :deep(.imaging-task) {
      .vxe-table--expanded {
        display: none;
      }
    }
    /* 已设置的任务 */
    :deep(.configured-task) {
      background: rgba($color: #8fbc8f, $alpha: 0.3) !important;
    }
    /* 冲突任务 */
    :deep(.conflicting-task) {
      background: rgba($color: #ffa2a2, $alpha: 0.3) !important;
    }
  }
}
</style>
