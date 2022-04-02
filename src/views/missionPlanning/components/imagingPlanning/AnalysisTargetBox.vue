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
            @click="saveDemandBatch">
            添加需求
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
    <u-table
      ref="targetTable"
      :border="false"
      :data="targetList"
      :height="table.height"
      v-loading="loading.isLoading"
      :element-loading-text="`目标初步可见性分析中，当前进度 ${loading.progress} ...`"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(255, 255, 255, 0.9)"
      show-body-overflow="tooltip"
      fit stripe beautifyTable size="small"
      :data-changes-scroll-top="false"
      @selection-change="onSelectionChange()">
      <u-table-column align="center" type="selection" width="35"/>
      <u-table-column align="center" type="index" label="序号" width="45"/>
      <u-table-column align="center" prop="type" label="类型" min-width="65"/>
      <u-table-column align="center" prop="name" label="名称" min-width="100"/>
      <u-table-column align="center" label="描述" min-width="130">
        <template slot-scope="{row}">
          {{ row.type === '手动框选' ? row.description : row.demandDesc }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="优先级" width="65">
        <template slot-scope="{row}">
          {{ row.priority || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="频次要求" width="75">
        <template slot-scope="{row}">
          {{ row.frequency || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="侧摆要求" width="75">
        <template slot-scope="{row}">
          {{ row.sideSwing || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="云量要求" width="75">
        <template slot-scope="{row}">
          {{ row.cloudData || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="用户" width="75">
        <template slot-scope="{row}">
          {{ row.userName || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="分析时间" width="250">
        <template slot-scope="{row}">
          <el-date-picker
            size="mini"
            :clearable="false"
            type="datetimerange"
            v-model="row.timeRange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            @change="handleTimeRangeChange()"
          >
          </el-date-picker>
        </template>
      </u-table-column>
      <u-table-column align="center" label="轨道选择" width="75">
        <template slot-scope="{row}">
          <el-button
            size="mini"
            type="text"
            @click="showOrbitSelectPage(row)">
            选择轨道
          </el-button>
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" width="120">
        <template slot-scope="{row}">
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
            :disabled="!row.type==='手动框选'"
            @click="saveDemand(row)">
            添加需求
          </el-button>
        </template>
      </u-table-column>
    </u-table>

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
        isLoading: false, // 是否正在进行粗分析,
        progress: '0/0' // 可见性分析进度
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

      /* 清除targetTable中当前目标 */
      let targetTable = cloneDeep(this.targetList)
      targetTable.splice(index, 1)
      store.commit('imagingPlanning/SET_TARGET_LIST', targetTable)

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
    saveDemand () {
      this.$toastUtil.showMessage('功能开发中...')
    },
    saveDemandBatch () {
      if (this.loading.isLoading) {
        this.$toastUtil.showErrorMessage('可见性分析中,请勿进行其他操作！')
        return
      }
      this.$toastUtil.showMessage('功能开发中...')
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

      /* 开始分析 */
      let satelliteId = this.satellite.id
      this.loading.isLoading = true
      let roughList = [] // 初步分析结果
      for (let i = 0, len = selectedTargets.length; i < len; i++) {
        const target = selectedTargets[i]
        // 设置当前分析进度
        this.setLoadingProgress(i + 1, len)

        // 生成 satelliteIdTleMap
        let satelliteIdTleMap = {}
        if (['1', '2'].includes(target.orbit.type.toString())) {
          if (satelliteId === target.orbit.satelliteId) {
            satelliteIdTleMap[satelliteId] = target.orbit.data
          }
        }

        // 接口入参
        let params = {
          satelliteIds: [satelliteId],
          satelliteIdTleMap: satelliteIdTleMap,
          target: geojsonRewind({
            type: 'FeatureCollection',
            features: [target.geoJson]
          }),
          scheduledStartTime: target.timeRange[0],
          scheduledEndTime: target.timeRange[1]
        }

        // 接口调用
        const promise = await OrekitModel.analyseAreaVisibilityWidely(params)
        if (!promise.data.status) {
          this.$toastUtil.showErrorMessage(`目标“${target.name}”初步分析失败！原因：${promise.data.msg}`)
          this.loading.isLoading = false
          return
        }

        // 返回结果存储与处理
        let visibleDetails = promise.data.info[satelliteId]
        if (!visibleDetails) {
          this.$toastUtil.showErrorMessage(`目标"${target.name}"不可见`)
          return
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
      } else {
        this.$EventBus.$emit('changeCurrentStep', 1)
        store.commit('imagingPlanning/SET_ROUGH_LIST', roughList)
      }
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
      let targetList = cloneDeep(this.targetList())
      targetList.find(target => target.key === this.table.currentRow.key).orbit = orbit
      store.commit('imagingPlanning/SET_TARGET_LIST', targetList)
    },
    handleTimeRangeChange () {
      store.commit('imagingPlanning/SET_TARGET_LIST', this.targetList)
    },
    getTableHeight () {
      this.$nextTick(() => {
        this.table.height = document.getElementsByClassName('analysis-target-select')[0].offsetHeight - 40
      })
    },
    setLoadingProgress (current, total) {
      this.loading.progress = `${current}/${total}`
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      targetList: state => state.imagingPlanning.targetList,
      manualList: state => state.imagingPlanning.manualList
    })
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

/deep/ .el-table {
  .cell {
    min-width: 35px !important;
  }

  .el-table__row td div {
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

  .el-range-separator {
    padding-top: 5px;
  }
}
</style>
