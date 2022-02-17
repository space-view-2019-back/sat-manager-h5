<template>
  <div v-if="displayType===1"
       v-loading="excel.loading"
       element-loading-text="正在导出Excel，耗时较长，请稍等..."
       element-loading-spinner="el-icon-loading"
       element-loading-background="rgba(255, 255, 255, 0.8)">
    <div class="param-query-param-data-table__operation-container">
      <div>
        <el-button
          icon="el-icon-share"
          size="small"
          @click="openExcelParamSelectDialog"
          :loading="excel.loading">
          数据导出
        </el-button>
        <el-button
          icon="el-icon-pie-chart"
          size="small"
          type="primary"
          @click="tableToChart">
          生成图表
        </el-button>
      </div>
      <span>{{ `当前查询 ${searchCondition.selectedParams.length} 个参数` }}</span>
    </div>
    <ux-grid
      ref="paramDataTable"
      :height="getTableHeight"
      beautifyTable
      class="param-query-param-data-table__param-data-table"
      v-loading.body="table.isLoading"
      element-loading-background="rgba(255, 255, 255, 0.8)"
      element-loading-spinner="el-icon-loading"
      element-loading-text="参数查询中..."
      show-body-overflow="tooltip"
      size="small"
      use-virtual>
      <ux-table-column align="center" min-width="60" title="序号" type="index"/>
      <ux-table-column v-if="searchCondition.timeType===1"
                       align="center" field="satelliteTime" min-width="150" title="星上时间"/>
      <ux-table-column v-if="searchCondition.timeType===2"
                       align="center" field="insertTime" min-width="150" title="插入时间"/>
      <template v-for="param in searchCondition.selectedParams">
        <ux-table-column :key="param.id" :min-width="getColumnWidth(param.paraName)" :title="param.paraName"
                         align="center"
                         resizable>
          <template slot-scope="{ row }">
            <div :style="{'text-align':param.paraName==='指令上注信息'?'left':'center',...getParaValueStyle(row,param.id)}"
                 style="white-space: pre-wrap"
                 v-html="getParaValue(row,param.id)">
            </div>
          </template>
        </ux-table-column>
        <ux-table-column
          v-if="searchCondition.timeType===1 && param.paraName!=='指令上注信息'"
          :key="'insertTime_'+param.id"
          :title="`${param.paraName.split('_')[0]}_插入时间`"
          align="center" min-width="160" resizable>
          <template slot-scope="{ row }">
            <div v-text="row[param.id]&&row[param.id].insertTime"/>
          </template>
        </ux-table-column>
        <ux-table-column
          v-if="searchCondition.timeType===2 && param.paraName!=='指令上注信息'"
          :key="'satelliteTime_'+param.id"
          :title="`${param.paraName.split('_')[0]}_星上时间`"
          align="center" min-width="160" resizable>
          <template slot-scope="{ row }">
            <div v-text="row[param.id]&&row[param.id].satelliteTime"/>
          </template>
        </ux-table-column>
      </template>
    </ux-grid>

    <div class="param-query-param-data-table__pagination-container">
      <el-pagination
        :current-page.sync="table.page.current" :page-size="table.page.size"
        :total="table.page.total"
        background
        layout="total,prev, pager, next,jumper"
        @current-change="queryByCondition(table.page.current)"/>
    </div>

    <el-dialog
      :visible.sync="excel.paramSelectDialogVisible"
      title="选择导出字段(不选默认导出全部)"
      width="40%">
      <el-checkbox-group v-model="excel.checkedParams">
        <template v-for="item in searchCondition.selectedParams">
          <el-checkbox :key="item.id" :label="item.id"> {{ item.paraName }}</el-checkbox>
        </template>
      </el-checkbox-group>
      <span slot="footer" class="dialog-footer">
    <el-button @click="excel.paramSelectDialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="openExportMessageBox">确 定</el-button>
  </span>
    </el-dialog>
  </div>
</template>

<script>

import { mapState } from 'vuex'
import pakoUtil from 'utils/pakoUtil'
import exportUtil from 'utils/exportUtil'
import dateUtil from 'utils/dateUtil'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import heightMinix from 'utils/heightMinix'

export default {
  props: ['defaultPageHeight'],
  mixins: [heightMinix],
  data () {
    return {
      table: {
        isLoading: false,
        data: [],
        page: {
          size: 1,
          total: 0,
          current: 0
        }
      },
      excel: {
        loading: false,
        paramSelectDialogVisible: false,
        checkedParams: []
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
    openExcelParamSelectDialog () {
      this.excel.checkedParams = []
      this.excel.paramSelectDialogVisible = true
    },
    /**
     * 打开导出MessageBox
     */
    openExportMessageBox () {
      this.$confirm('是否导出当前查询条件数据？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.exportToExcel()
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '导出操作取消'
        })
      })
    },
    /**
     * 导出Excel
     */
    async exportToExcel () {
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
      let paramIds
      if (this.excel.checkedParams.length < 1) {
        paramIds = selectedParams.map(item => item.id)
      } else {
        paramIds = this.excel.checkedParams
      }
      this.excel.paramSelectDialogVisible = false

      paramIds = paramIds.filter(e => Number(e) > 0)
      this.excel.loading = true
      let promise = await ParamDataModel.exportToExcel(this.satellite.id, paramIds, dataType, timeType
        , [timeRange[0], timeRange[1]], isShowInstructionInfo)
      exportUtil.exportExcel(promise.data, promise)
      this.excel.loading = false
    },
    /**
     * table转换成Chart
     */
    tableToChart () {
      this.$toastUtil.showMessage('功能开发中,敬请期待！', 'success')
    },
    /**
     * 查询表格数据
     */
    async queryByCondition (current) {
      this.$EventBus.$emit('switchLoading', 'table', true)
      this.table.isLoading = true
      this.table.page.current = current
      let size = this.table.page.size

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

      let searchStartDate = new Date(timeRange[0])
      let searchEndDate = new Date(timeRange[1])
      /* 获取数据总页数 */
      this.table.page.total = Math.ceil(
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
      } else if (current === this.table.page.total) {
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
      this.table.isLoading = false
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
        let paraValue = paramData.paramValueDetail
        if (this.searchCondition.isShowRawValue) {
          paraValue += `(${paramData.rawValue})`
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
          return 200
        }
        return paraName.length * 14
      }
    },
    getTableHeight () {
      // let routerViewContainer = document.getElementsByClassName('el-main')[0]
      let routerViewContainer = this.innerHeight
      // const operationContainerHeight = 50
      // const paginationContainerHeight = 32
      // ParamQueryTable组件占router-view的86.7%，10为预留的余量
      // return routerViewContainer.offsetHeight * 0.867 - operationContainerHeight - paginationContainerHeight - 10
      return routerViewContainer - (265 + this.defaultPageHeight)
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.param-query-param-data-table {
  &__operation-container {
    padding: 2px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 42px;

    > span {
      color: #A6A6A6;
      padding-right: 2%;
    }
  }

  &__pagination-container {
    display: flex;
    justify-content: center;
  }

  &__param-data-table {
    max-height: calc(100vh - 255px) !important;
    /* 取消设置table中td最高高度 */
    .elx-cell {
      max-height: unset !important;
    }
  }
}
</style>
