<template>
  <div v-if="displayType==='table'">
    <div class="operation-container">
      <div>
        <span class="display-setting">
          <span>显示选项：</span>
          <el-checkbox
            :disabled="searchCondition.timeType===1"
            v-model="options.showSatelliteTime">
            星上时间
          </el-checkbox>
          <el-checkbox
            :disabled="searchCondition.timeType===2"
            v-model="options.showInsertTime">
            插入时间
          </el-checkbox>
          <el-checkbox
            v-model="options.showParamValueDetail">
            工程值
          </el-checkbox>
          <el-checkbox
            v-model="options.showRawValue">
            源码值
          </el-checkbox>
        </span>
      </div>

      <span>{{ `当前查询 ${searchCondition.selectedParams.length} 个参数` }}</span>
    </div>

    <ux-grid
      size="small"
      use-virtual
      beautifyTable
      ref="paramDataTable"
      :height="getTableHeight"
      show-body-overflow="tooltip"
      class="data-table"
      v-loading.body="isLoading"
      element-loading-background="rgba(255, 255, 255, 0.8)"
      element-loading-spinner="el-icon-loading"
      element-loading-text="参数查询中...">
      <ux-table-column
        align="center"
        min-width="60"
        title="序号"
        type="index"/>

      <ux-table-column
        v-if="searchCondition.timeType===1"
        align="center"
        field="satelliteTime"
        min-width="150"
        title="星上时间"/>

      <ux-table-column
        v-if="searchCondition.timeType===2"
        align="center"
        field="insertTime"
        min-width="150"
        title="插入时间"/>
      <template v-for="param in searchCondition.selectedParams">
        <ux-table-column
          resizable
          align="center"
          :key="param.id"
          :title="param.paraName"
          :min-width="getColumnWidth(param.paraName)">
          <template slot-scope="{ row }">
            <div
              :style="{'text-align':param.paraName==='指令上注信息'?'left':'center',...getParaValueStyle(row,param.id)}"
              style="white-space: pre-wrap"
              v-html="getParaValue(row,param.id)">
            </div>
          </template>
        </ux-table-column>

        <ux-table-column
          v-if="searchCondition.timeType===1 && options.showInsertTime && param.paraName!=='指令上注信息'"
          resizable
          align="center"
          :key="'insertTime_'+param.id"
          :title="`${param.paraName.split('_')[0]}_插入时间`"
          :min-width="getColumnWidth(`${param.paraName.split('_')[0]}_插入时间`)">
          <template slot-scope="{ row }">
            <div v-text="row[param.id]&&row[param.id].insertTime"/>
          </template>
        </ux-table-column>

        <ux-table-column
          v-if="searchCondition.timeType===2 && options.showSatelliteTime && param.paraName!=='指令上注信息'"
          resizable
          align="center"
          :key="'satelliteTime_'+param.id"
          :title="`${param.paraName.split('_')[0]}_星上时间`"
          :min-width="getColumnWidth(`${param.paraName.split('_')[0]}_星上时间`)">
          <template slot-scope="{ row }">
            <div v-text="row[param.id]&&row[param.id].satelliteTime"/>
          </template>
        </ux-table-column>
      </template>
    </ux-grid>

    <div class="pagination-container">
      <el-pagination
        :current-page.sync="page.current"
        :page-size="page.size"
        :total="page.total"
        background
        layout="total,prev, pager, next,jumper"
        @current-change="queryByCondition(page.current)"/>
    </div>
  </div>
</template>

<script>

import { mapState } from 'vuex'
import pakoUtil from 'utils/pakoUtil'
import dateUtil from 'utils/dateUtil'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  props: ['defaultPageHeight'],
  data () {
    return {
      options: {
        showRawValue: false,
        showParamValueDetail: true,
        showSatelliteTime: true,
        showInsertTime: true
      },
      isLoading: false,
      data: [],
      page: {
        size: 1,
        total: 0,
        current: 0
      }
    }
  },
  created () {
    this.$EventBus.$on('onParamTableQuery', () => {
      this.queryByCondition(1)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('onParamTableQuery')
  },
  methods: {
    /**
     * 查询表格数据
     */
    async queryByCondition (current) {
      this.$EventBus.$emit('switchLoading', 'table', true)
      this.isLoading = true
      this.page.current = current
      let size = this.page.size

      let {
        timeType,
        timeRange,
        dataType,
        isShowInstructionInfo,
        selectedParams
      } = this.searchCondition

      if (!timeRange || timeRange.length !== 2) {
        this.$toastUtil.showMessage('未选择查询时间范围！', 'error')
        return
      }
      if (!selectedParams || selectedParams.length === 0) {
        this.$toastUtil.showMessage('未选择查询参数！', 'error')
        return
      }

      /* 设置table显示选项默认值 */
      if (timeType === 1) {
        this.options.showSatelliteTime = true
        this.options.showInsertTime = false
      } else if (timeType === 2) {
        this.options.showSatelliteTime = false
        this.options.showInsertTime = true
      }

      let searchStartDate = new Date(timeRange[0])
      let searchEndDate = new Date(timeRange[1])
      /* 获取数据总页数 */
      this.page.total = Math.ceil(
        (dateUtil.getEndOfDay(searchEndDate).getTime() - dateUtil.getStartOfDay(searchStartDate).getTime()) / (size * 86400000))

      /* 根据当前页数计算时间 */
      let startDate = null
      let endDate = null

      if (current === 1) {
        /* 如果当前为第一页 */
        startDate = searchStartDate
        endDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(startDate, size))
        if (searchEndDate.getTime() < endDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate
        }
      } else if (current === this.page.total) {
        /* 如果当前为最后一页 */
        startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
        endDate = searchEndDate
      } else {
        /* 如果为中间页 */
        startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
        endDate = this.$dateUtil.plusDay(startDate, size)
      }
      // this.$toastUtil.showMessage(`查询时间范围（${this.$dateUtil.formatByDefault(startDate)}==>${this.$dateUtil.formatByDefault(endDate)}）`, 'success', 10000)

      /* 根据查询时间进行参数查询 */
      let paramIds = selectedParams.map(item => item.id)
      let promise = await ParamDataModel.queryForTable(this.satellite.id, paramIds, dataType, timeType
        , [this.$dateUtil.formatByDefault(startDate), this.$dateUtil.formatByDefault(endDate)], isShowInstructionInfo)
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
        return
      }
      let data = JSON.parse(pakoUtil.unzip(promise.data.info))
      if (!Object.keys(data).length) {
        this.$toastUtil.showMessage(`${this.$dateUtil.formatByDefault(startDate)}到${this.$dateUtil.formatByDefault(endDate)}之间无历史参数数据！`, 'warning', 10000)
      }
      this.$refs.paramDataTable.reloadData(data)
      this.$refs.paramDataTable.doLayout(true)
      this.isLoading = false
      this.$EventBus.$emit('switchLoading', 'table', false)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.paramQuery.satellite,
      searchCondition: state => state.paramQuery.searchCondition,
      displayType: state => state.paramQuery.displayType
    }),
    /**
     * 获取table显示的paraValue
     */
    getParaValue () {
      return function (rowData, paramId) {
        let paramData = rowData[paramId]
        if (!paramData) {
          return ''
        }

        let paraValue = ''
        let {
          showRawValue,
          showParamValueDetail
        } = this.options
        let {
          rawValue,
          paramValueDetail
        } = paramData
        if (showParamValueDetail) {
          paraValue = paramValueDetail
          if (showRawValue) {
            paraValue += `(0x${rawValue})`
          }
        } else {
          if (showRawValue) {
            paraValue += `0x${rawValue}`
          }
        }

        let errorFlagMap = {
          1: '阈值错误',
          2: '阈值错误',
          3: '阈值错误',
          4: '随时间变化错误',
          5: '随时间变化错误',
          6: '随时间变化错误',
          7: '关联计算错误'
        }
        let errorFlag = paramData.errorFlag
        if (errorFlag) {
          paraValue += `(${errorFlagMap[errorFlag]})`
        }
        return paraValue
      }
    },
    /**
     * 为异常的参数工程值添加标识
     */
    getParaValueStyle () {
      return function (rowData, paramId) {
        let paramData = rowData[paramId]
        if (!paramData) {
          return ''
        }
        let errorFlag = paramData.errorFlag
        let style = {}
        if (errorFlag) {
          style.color = 'rgba(255, 0, 0, 0.63)'
        }
        return style
      }
    },
    /**
     * 计算列宽
     */
    getColumnWidth () {
      return function (paraName) {
        if (paraName === '指令上注信息') {
          return 600
        }
        let length = paraName.length

        /* 避免宽度过窄 */
        if (length < 6) {
          length = 6
        }
        return length * 20
      }
    },
    getTableHeight () {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - (250 + this.defaultPageHeight)
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.operation-container {
  padding: 0 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;

  > span {
    color: grey;
    padding-right: 2%;
  }

  .display-setting {
    margin-left: 20px;
  }
}

.pagination-container {
  padding-top: 6px;
  display: flex;
  justify-content: center;
}

.data-table {
  max-height: calc(100vh - 255px) !important;
  /* 取消设置table中td最高高度 */
  /deep/ .elx-cell {
    max-height: unset !important;
  }
}
</style>
