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
    <u-table
      ref="roughTable"
      :border="false"
      :data="roughList"
      :height="table.height"
      show-body-overflow="tooltip"
      fit stripe beautifyTable size="small"
      :data-changes-scroll-top="false"
      @selection-change="onSelectionChange()"
      :row-key="getRowKey">
      <u-table-column align="center" type="selection" width="35" reserve-selection/>
      <u-table-column align="center" type="index" label="序号" width="45"/>
      <u-table-column align="center" prop="type" label="类型" min-width="65"/>
      <u-table-column align="center" prop="name" label="目标名称" min-width="100"/>
      <u-table-column align="center" label="优先级" width="65">
        <template slot-scope="{row}">
          {{ row.priority || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" prop="visibleDetail.startTime" label="预计开始时间" min-width="120"/>
      <u-table-column align="center" prop="visibleDetail.endTime" label="预计结束时间" min-width="120"/>
      <u-table-column align="center" label="预计时长" min-width="100">
        <template slot-scope="{row}">
          {{ row.visibleDetail.duration }}秒
        </template>
      </u-table-column>
      <u-table-column align="center" label="云量要求" min-width="75">
        <template slot-scope="{row}">
          {{ row.cloudData || '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="云量" min-width="75">
        <template slot-scope="{row}">
          {{ row.visibleDetail.cloudData.cloud }}%
        </template>
      </u-table-column>
      <u-table-column align="center" label="太阳高度角" min-width="95">
        <template slot-scope="{row}">
          {{ '-' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" width="120">
        <template slot-scope="{row}">
          <el-button
            size="mini"
            type="text"
            @click="removeResult(row)">
            删除结果
          </el-button>
        </template>
      </u-table-column>
    </u-table>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import SelectTableHeader from 'components/SelectTableHeader'
import { cloneDeep } from 'lodash'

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
      cloneResults.forEach(result => {
        delete result.visibleAreaLeafletIds
      })
      store.commit('imagingPlanning/SET_DETAILED_LIST', selectedResults)
      this.$EventBus.$emit('changeCurrentStep', 1)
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

/deep/ .el-table {
  .cell {
    min-width: 35px !important;
  }

  .el-table__row td div {
    padding: 0 !important;
  }
}
</style>
