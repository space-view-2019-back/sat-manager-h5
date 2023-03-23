<!-- 初步分析页 -->
<template>
  <div class="analysis-rough-result">
    <!-- 当前已选中条目 -->
    <select-table-header class="select-tips">
      <template v-slot:content>
        <span>
          当前选中了<span class="color">{{ table.selectedNum }}</span>项
        </span>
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
            @click="saveResultBatch()">
            添加结果
          </el-button>
        </span>
      </template>
    </select-table-header>

    <!-- 表单数据 -->
    <ux-grid
      ref="roughTable"
      size="small"
      :data="roughList"
      :border="false"
      :height="table.height"
      show-overflow="tooltip"
      @selection-change="onSelectionChange"
      @cell-mouse-enter="onCellMouseEnter"
      @cell-mouse-leave="onCellMouseLeave"
      :highlightCurrentRow="false"
      keep-source
      :checkboxConfig="{checkField:getRowKey}"
      stripe beautify-table
      :edit-config="{trigger: 'click', mode: 'cell'}">
      <ux-table-column align="center" type="checkbox" width="35"/>
      <ux-table-column align="center" type="index" title="序号" width="45"/>
      <ux-table-column align="center" field="type" title="类型" min-width="65"/>
      <ux-table-column
        align="center"
        title="结果名称"
        min-width="130"
        :edit-render="{autofocus: '.el-input__inner'}">
        <template v-slot="{ row }">
          {{ row.name }}
        </template>
        <template v-slot:edit="{row}">
          <el-input v-model="row.name" @change="onNameChange($event,row)"/>
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="优先级" width="65">
        <template slot-scope="{row}">
          {{ row.priority || '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" field="visibleDetail.startTime" title="预计开始时间" min-width="120"/>
      <ux-table-column align="center" field="visibleDetail.endTime" title="预计结束时间" min-width="120"/>
      <ux-table-column align="center" title="预计时长" min-width="100">
        <template slot-scope="{row}">
          {{ row.visibleDetail.duration }}秒
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="升降轨" min-width="120">
        <template slot-scope="{row}">
          {{ row.visibleDetail.isRising ? '升轨' : '降轨' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="云量要求" min-width="75">
        <template slot-scope="{row}">
          {{ row.cloudData || '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="云量" min-width="75">
        <template slot-scope="{row}">
          {{ row.visibleDetail.cloudData ? `${row.visibleDetail.cloudData.cloud}%` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="太阳高度角" min-width="95">
        <template slot-scope="{row}">
          {{ row.visibleDetail.pointSolarInfo ? `${row.visibleDetail.pointSolarInfo.altitude}°` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="操作" width="90">
        <template slot-scope="{row}">
          <el-button
            size="mini"
            type="text"
            @click="removeResult(row)">
            删除结果
          </el-button>
        </template>
      </ux-table-column>
    </ux-grid>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import SelectTableHeader from 'components/SelectTableHeader'
import { cloneDeep } from 'lodash'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import geojsonRewind from 'geojson-rewind'

export default {
  name: 'AnalysisRoughResult',
  components: {
    SelectTableHeader
  },
  data () {
    return {
      table: {
        selectedNum: 0,
        height: 100,
        currentRow: null // 当前正在操作的row
      }
    }
  },
  mounted () {
    this.getTableHeight()
    /* 默认全选数据 */
    this.$refs.roughTable.toggleAllSelection()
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
      row.visibleAreaLeafletIds?.forEach(leafletId => {
        this.$EventBus.$emit('highlightLayer', leafletId, true)
      })
    },
    onCellMouseLeave (row) {
      row.visibleAreaLeafletIds?.forEach(leafletId => {
        this.$EventBus.$emit('highlightLayer', leafletId, false, {
          stroke: true,
          color: '#FF8F00',
          opacity: 0.5
        })
      })
    },
    getSelectedData () {
      return this.$refs.roughTable.getCheckboxRecords()
    },
    removeResult (result) {
      /* 用于修复u-table中数据删除后getCheckboxRecords()时被删除数据依旧还在的bug */
      this.$refs.roughTable.toggleRowSelection([{
        row: result,
        selected: false
      }])

      let cloneRoughList = cloneDeep(this.roughList)
      let index = cloneRoughList.findIndex(e => e.key === result.key)
      if (index === -1) {
        return
      }
      this.clearVisibleAreas()

      /* 删除数据 */
      cloneRoughList.splice(index, 1)
      store.commit('imagingPlanning/SET_ROUGH_LIST', cloneRoughList)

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
      let cloneResults = cloneDeep(selectedResults)
      for (let i = 0, len = cloneResults.length; i < len; i++) {
        let result = cloneResults[i]
        delete result.visibleAreaLeafletIds
        let promise = await this.analysisLateralSwingAngleRange(result)
        if (promise.data.status) {
          result.lateralSwingAngleRange = promise.data.info.join(',')
        } else {
          result.lateralSwingAngleRange = '-'
        }
      }
      store.commit('imagingPlanning/SET_DETAILED_LIST', cloneResults)
      this.$EventBus.$emit('changeCurrentStep', 1)
    },
    /**
     * 分析卫星侧摆角范围
     */
    async analysisLateralSwingAngleRange (result) {
      /* 生成 satelliteIdTleMap和satelliteIdYawAngleMap */
      let tle
      if (['1', '2'].includes(result.orbit.type.toString())) {
        tle = result.orbit.data
      }

      /* 组装接口入参 */
      const scheduledStartTime = result.visibleDetail.startTime
      const scheduledEndTime = result.visibleDetail.endTime
      let params = {
        satelliteId: this.satellite.id,
        tle: tle,
        target: geojsonRewind({
          type: 'FeatureCollection',
          features: [result.geoJson]
        }),
        scheduledStartTime: scheduledStartTime,
        scheduledEndTime: scheduledEndTime
      }

      /* 接口调用 */
      return await OrekitModel.analysisLateralSwingAngleRange(params)
    },
    stepBack () {
      this.$EventBus.$emit('changeCurrentStep', -1)
    },
    getTableHeight () {
      this.$nextTick(() => {
        this.table.height = document.getElementsByClassName('analysis-rough-result')[0].offsetHeight - 40
      })
    },
    /**
     * 清除目标可见区域图层
     */
    clearVisibleAreas () {
      let roughList = cloneDeep(this.roughList)
      roughList.forEach(result => {
        result.visibleAreaLeafletIds?.forEach(leafletId => {
          this.$EventBus.$emit('removeLayer', leafletId)
        })
        delete result.visibleAreaLeafletIds
      })
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    /**
     * 重绘目标可见区域图层
     */
    repaintVisibleAreas () {
      this.clearVisibleAreas()
      /* 过滤出需要绘制可见区域的数据 */
      let paintKeys = this.getSelectedData().map(e => e.key)
      /* 绘制可见区域 */
      this.$EventBus.$emit('paintRoughVisibleAreas', paintKeys)
    },
    /**
     * 结果名称变更触发事件
     */
    onNameChange (newName, row) {
      row.visibleAreaLeafletIds?.forEach(leafletId => {
        this.$EventBus.$emit('changePopup', leafletId, newName)
      })
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      roughList: state => state.imagingPlanning.roughList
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
.analysis-rough-result {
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
}
</style>
