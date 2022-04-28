<!-- 目标选择页 -->
<template>
  <div class="analysis-target-select">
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
            @click="removeTargetBatch()">
            清除目标
          </el-button>
          <el-button
            class="tips-button"
            type="text"
            @click="analysisBatch"
            :loading="loading.loading">
            开始分析
          </el-button>
        </span>
      </template>
    </select-table-header>

    <!-- 表单数据 -->
    <ux-grid
      ref="targetTable"
      size="small"
      :data="targetList"
      :border="false"
      :height="table.height"
      show-overflow="tooltip"
      @selection-change="onSelectionChange"
      @cell-mouse-enter="onCellMouseEnter"
      @cell-mouse-leave="onCellMouseLeave"
      :highlightCurrentRow="false"
      keep-source
      :rowId="'key'"
      row-key
      stripe beautify-table
      :checkboxConfig="{checkField:getRowKey}"
      :edit-config="{trigger: 'click', mode: 'cell'}"
      v-loading="loading.isLoading"
      :element-loading-text="`目标初步可见性分析中...`"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(255, 255, 255, 0.9)">
      <ux-table-column align="center" type="checkbox" width="35"/>
      <ux-table-column align="center" type="index" title="序号" width="45"/>
      <ux-table-column align="center" field="type" title="类型" min-width="65"/>
      <ux-table-column
        align="center"
        title="名称"
        min-width="100"
        :edit-render="{autofocus: '.el-input__inner'}">
        <template v-slot="{ row }">
          {{ row.name }}
        </template>
        <template v-slot:edit="{row}">
          <el-input v-model="row.name" @change="onNameChange($event,row)"/>
        </template>
      </ux-table-column>
      <ux-table-column
        align="center"
        title="描述"
        min-width="130"
        :edit-render="{autofocus: '.el-input__inner'}">
        <template v-slot="{ row }">
          {{ row.description }}
        </template>
        <template v-slot:edit="{row}">
          <el-input v-model="row.description"/>
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="优先级" width="65">
        <template slot-scope="{ row }">
          {{ row.priority || '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="频次要求" width="85">
        <template slot-scope="{ row }">
          {{ row.frequency ? `${row.frequency}小时/次` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="侧摆要求" width="75">
        <template slot-scope="{ row }">
          {{ row.lateralSwingAngle ? `${row.lateralSwingAngle}°` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="云量要求" width="75">
        <template slot-scope="{ row }">
          {{ row.cloudPercent ? `${row.cloudPercent}%` : '-' }}
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="用户" width="65">
        <template slot-scope="{ row }">
          {{ row.userName || '-' }}
        </template>
      </ux-table-column>
      <ux-table-column
        align="center"
        title="分析时间"
        min-width="250"
        :edit-render="{autofocus: '.el-range-input'}">
        <template v-slot="{ row }">
          {{ row.timeRange.length === 2 ? `${row.timeRange[0]}至${row.timeRange[1]}` : '未设置' }}
        </template>
        <template v-slot:edit="{row}">
          <el-date-picker
            @change="onTimeRangeChange($event,row)"
            size="mini"
            :clearable="false"
            type="datetimerange"
            v-model="row.timeRange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss"
          />
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="轨道选择" width="75">
        <template slot-scope="{ row }">
          <el-button
            size="mini"
            type="text"
            @click="showOrbitSelectPage(row)">
            选择轨道
          </el-button>
        </template>
      </ux-table-column>
      <ux-table-column align="center" title="操作" width="120">
        <template slot-scope="{ row }">
          <el-button
            size="mini"
            type="text"
            @click="removeTarget(row)">
            删除目标
          </el-button>
          <el-button
            size="mini"
            type="text"
            style="margin-left: 6px;"
            :disabled="row.type==='需求目标'"
            @click="saveDemand(row)">
            添加需求
          </el-button>
        </template>
      </ux-table-column>
    </ux-grid>

    <!-- 轨道选择页面 -->
    <orbit-select-page/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import OrbitSelectPage from 'components/OrbitSelectPage'
import SelectTableHeader from 'components/SelectTableHeader'
import geojsonRewind from 'geojson-rewind'
import { cloneDeep } from 'lodash'

export default {
  name: 'AnalysisTargetBox',
  components: {
    SelectTableHeader,
    OrbitSelectPage
  },
  data () {
    return {
      table: {
        selectedNum: 0,
        height: 100,
        currentRow: null // 当前正在操作的row
      },
      loading: {
        isLoading: false // 是否正在进行粗分析
      }
    }
  },
  mounted () {
    this.getTableHeight()
  },
  methods: {
    onSelectionChange () {
      this.table.selectedNum = this.getSelectedTarget().length
    },
    onCellMouseEnter (row) {
      this.$EventBus.$emit('highlightLayerByType', 'targetList', row, true)
    },
    onCellMouseLeave (row) {
      this.$EventBus.$emit('highlightLayerByType', 'targetList', row, false)
    },
    getSelectedTarget () {
      return this.$refs.targetTable.getCheckboxRecords()
    },
    removeTarget (target) {
      let leafletId = target._leaflet_id

      /* 获取目标index */
      let index = this.targetList.findIndex(e => e._leaflet_id === leafletId)
      if (index === -1) {
        return
      }

      /* 清除targetList中当前目标 */
      let targetList = cloneDeep(this.targetList)
      targetList.splice(index, 1)
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)

      /* 从地图上删除对应图层 */
      this.$EventBus.$emit('removeLayer', leafletId)
    },
    removeTargetBatch () {
      if (this.loading.isLoading) {
        this.$toastUtil.showErrorMessage('可见性分析中,请勿进行其他操作！')
        return
      }

      let selectedTargets = this.getSelectedTarget()
      selectedTargets.forEach(target => this.removeTarget(target))
    },
    saveDemand (row) {
      this.$EventBus.$emit('showDemandAdditionDialog', row)
    },
    async analysisBatch () {
      let selectedTargets = this.getSelectedTarget()
      if (!selectedTargets.length) {
        this.$toastUtil.showErrorMessage('请选择分析目标！')
        return
      }

      /* 校验分析时间与轨道 */
      for (let target of selectedTargets) {
        if (!target.timeRange || target.timeRange.length !== 2) {
          this.$toastUtil.showErrorMessage(`目标“${target.name}”未选择分析时间！`)
          return
        }
        if (!target.orbit || !target.orbit.data) {
          this.$toastUtil.showErrorMessage(`目标”${target.name}“未选择分析轨道！`)
          return
        }
      }

      /* 生成粗分析接口入参 */
      let satelliteId = this.satellite.id
      this.loading.isLoading = true
      let params = []
      for (let i = 0, len = selectedTargets.length; i < len; i++) {
        const target = selectedTargets[i]
        // 生成 satelliteIdTleMap
        let satelliteIdTleMap = {}
        if (['1', '2'].includes(target.orbit.type.toString())) {
          if (satelliteId === target.orbit.satelliteId) {
            satelliteIdTleMap[satelliteId] = target.orbit.data
          }
        }
        // 接口入参
        params.push({
          key: target.key,
          satelliteIds: [satelliteId],
          satelliteIdTleMap: satelliteIdTleMap,
          target: geojsonRewind({
            type: 'FeatureCollection',
            features: [target.geoJson]
          }),
          scheduledStartTime: target.timeRange[0],
          scheduledEndTime: target.timeRange[1]
        })
      }

      /* 接口调用 */
      const promise = await OrekitModel.analyseAreaVisibilityWidelyBatch(params)

      /* 失败结果处理 */
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(`初步分析失败！原因：${promise.data.msg}`)
        this.loading.isLoading = false
        return
      }

      /* 返回结果存储与处理 */
      let targetSatVisibleDetailMap = promise.data.info
      let roughList = [] // 初步分析结果
      for (let i = 0, len = selectedTargets.length; i < len; i++) {
        const target = selectedTargets[i]
        let satVisibleDetailMap = targetSatVisibleDetailMap[target.key]
        let visibleDetails = satVisibleDetailMap[satelliteId]
        if (!satVisibleDetailMap || !visibleDetails) {
          continue
        }

        visibleDetails.forEach((visibleDetail, index) => {
          let cloneTarget = cloneDeep(target)
          cloneTarget.key = this.$fun.getSnowFlakeId()
          cloneTarget.targetKey = target.key
          cloneTarget.targetName = target.name
          cloneTarget.name = `${target.name}_结果${index + 1}`
          cloneTarget.visibleDetail = visibleDetail
          roughList.push(cloneTarget)
        })
      }

      /* 切换分析步骤step，存储结果，取消loading */
      this.loading.isLoading = false
      if (!roughList.length) {
        this.$toastUtil.showErrorMessage('所有目标区域不可见！')
        return
      }
      this.$EventBus.$emit('changeCurrentStep', 1)
      store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
    },
    showOrbitSelectPage (row) {
      if (!row.timeRange || row.timeRange.length !== 2) {
        this.$toastUtil.showErrorMessage(`请先选择目标"${row.name}"分析时间`)
        return
      }
      this.table.currentRow = row

      this.$EventBus.$emit('openOrbitSelectPage', {
        satelliteId: this.satellite.id,
        timeRange: row.timeRange,
        orbit: row.orbit
      })
    },
    onOrbitSelected (orbit) {
      let targetList = cloneDeep(this.targetList)
      let currentTarget = targetList.find(target => target.key === this.table.currentRow.key)
      currentTarget.orbit = orbit
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
      this.$refs.targetTable.toggleRowSelection([{
        row: currentTarget,
        selected: true
      }])
    },
    /**
     * 任务规划时间变更触发事件
     */
    onTimeRangeChange (value, row) {
      let targetList = cloneDeep(this.targetList)
      let currentTarget = targetList.find(target => target.key === row.key)
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
      this.$refs.targetTable.toggleRowSelection([{
        row: currentTarget,
        selected: true
      }])
    },
    /**
     * 结果名称变更触发事件
     */
    onNameChange (newName, row) {
      this.$EventBus.$emit('changePopup', row._leaflet_id, newName)
    },
    getTableHeight () {
      this.$nextTick(() => {
        this.table.height = document.getElementsByClassName('analysis-target-select')[0].offsetHeight - 40
      })
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      targetList: state => state.imagingPlanning.targetList
    }),
    getRowKey () {
      return function (row) {
        return row.key
      }
    }
  },
  watch: {
    /**
     * 主要用于数据更新时更新LocalStorage中的缓存
     */
    targetList: {
      deep: true,
      handler (newVal, oldVal) {
        store.commit('imagingPlanning/SET_TARGET_LIST', this.targetList)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.analysis-target-select {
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

  /* 分析中样式 */
  .is-loading {
    display: flex;
    background-color: transparent !important;
    cursor: not-allowed !important;
    position: unset;
    pointer-events: unset;
  }
}

/deep/ .elx-table {
  .elx-cell {
    padding: 0 !important;
  }
}

/* 调整table中的el-date-picker样式 */
/deep/ .el-date-editor {
  padding: 3px 0 !important;
  width: 245px !important;

  .el-range__icon {
    display: none;
  }

  .el-range-input {
    width: 110px;
  }
}
</style>
