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

    <vxe-grid
      :key="tableKey"
      size="small"
      ref="paramDataTable"
      :height="getTableHeight"
      show-overflow="tooltip"
      show-header-overflow="tooltip"
      class="data-table"
      v-loading.body="isLoading"
      element-loading-background="rgba(255, 255, 255, 0.8)"
      element-loading-spinner="el-icon-loading"
      element-loading-text="参数查询中..."
    />

    <div class="pagination-container">
      <el-pagination
        :current-page.sync="page.current"
        :page-size="page.size"
        :total="page.total"
        background
        layout="total,prev, pager, next,jumper"
        @current-change="queryByCondition(page.current)"
      />
    </div>

    <!-- canvas used to compute column title width ,invisible -->
    <canvas v-show="false" />
  </div>
</template>

<script>

import { mapState } from 'vuex'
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
      tableKey: '',
      page: {
        size: 1,
        total: 0,
        current: 0
      },
      canvasContext: null
    }
  },
  mounted () {
    this.$EventBus.$on('onParamTableQuery', () => {
      this.$nextTick(() => {
        this.queryByCondition(1)
      })
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('onParamTableQuery')
  },
  methods: {
    /**
     * 生产表格列
     */
    produceColumns () {
      const cols = []
      /* 序号列 */
      cols.push({
        title: '序号',
        type: 'seq',
        align: 'center',
        minWidth: '60',
        resizable: true
      })
      /* 根据搜索条件决定第二列是显示星上时间还是插入时间 */
      const timeType = this.searchCondition.timeType
      if (timeType === 1) {
        cols.push({
          title: '星上时间',
          field: 'satelliteTime',
          align: 'center',
          minWidth: '150',
          resizable: true
        })
      } else if (timeType === 2) {
        cols.push({
          title: '插入时间',
          field: 'insertTime',
          align: 'center',
          minWidth: '150',
          resizable: true
        })
      }
      /* 生产参数信息列 */
      this.searchCondition.selectedParams.forEach(param => {
        const paraName = param.paraCode ? `${param.paraCode}_${param.paraName}` : param.paraName
        /* 参数或指令内容 */
        cols.push({
          align: 'center',
          minWidth: this.getColumnWidth(paraName),
          resizable: true,
          title: paraName,
          slots: {
            default: ({
                        row,
                        column
                      }) => {
              return [
                <div
                  style={this.getParaValueStyle(row, param)}
                  domPropsInnerHTML={this.getParaValue(row, param.id)}
                />
              ]
            }
          }
        })

        /* 参数或指令插入时间 */
        if (paraName !== '指令上注信息' && timeType === 1 && this.options.showInsertTime) {
          const title = `${paraName}_插入时间`
          cols.push({
            align: 'center',
            minWidth: this.getColumnWidth(title),
            resizable: true,
            title: title,
            slots: {
              default: ({
                          row,
                          column
                        }) => {
                return [
                  <div>{row[param.id] && row[param.id].insertTime}</div>
                ]
              }
            }
          })
        }

        /* 参数或指令星上时间 */
        if (paraName !== '指令上注信息' && timeType === 2 && this.options.showSatelliteTime) {
          const title = `${paraName}_星上时间`
          cols.push({
            align: 'center',
            minWidth: this.getColumnWidth(title),
            resizable: true,
            title: title,
            slots: {
              default: ({
                          row,
                          column
                        }) => {
                return [
                  <div>{row[param.id] && row[param.id].satelliteTime}</div>
                ]
              }
            }
          })
        }
      })
      this.$refs.paramDataTable.reloadColumn(cols)
    },
    /**
     * 查询表格数据
     */
    async queryByCondition (current) {
      this.$EventBus.$emit('switchLoading', 'table', true)
      // 销毁原table避免页面无响应问题
      this.tableKey = this.$fun.getSnowFlakeId()
      this.$nextTick(async () => {
        this.produceColumns()
        this.isLoading = true
        this.page.current = current
        let size = this.page.size

        let {
          timeType,
          timeRange,
          dataType,
          isShowInstructionInfo,
          selectedParams,
          accurateSatelliteTime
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
        this.options.showSatelliteTime = (timeType === 1);
        this.options.showInsertTime = (timeType === 2);
        let searchStartDate = new Date(timeRange[0])
        let searchEndDate = new Date(timeRange[1])
        /* 获取数据总页数 */
        this.page.total = Math.ceil(
          (dateUtil.getEndOfDay(searchEndDate).getTime() - dateUtil.getStartOfDay(searchStartDate).getTime()) / (size * 86400000))

        /* 根据当前页数计算时间 */
        let startDate
        let endDate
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
        let promise = await ParamDataModel.queryForTable(this.satellite.id, paramIds, dataType, timeType,
          [this.$dateUtil.formatByDefault(startDate), this.$dateUtil.formatByDefault(endDate)],
          isShowInstructionInfo, accurateSatelliteTime)
        if (!promise.data.status) {
          this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
          this.isLoading = false
          this.$EventBus.$emit('switchLoading', 'table', false)
          return
        }
        let data = promise.data.info
        if (!Object.keys(data).length) {
          this.$toastUtil.showMessage(`${this.$dateUtil.formatByDefault(startDate)}到${this.$dateUtil.formatByDefault(endDate)}之间无历史参数数据！`, 'warning', 10000)
        }
        this.$refs.paramDataTable.reloadData(data)
        this.isLoading = false
        this.$EventBus.$emit('switchLoading', 'table', false)
      })
    },
    /**
     * 使用Canvas计算字符宽度
     *
     * @param  text 待计算字符
     * @param  font 字体样式 (例如："bold 14px verdana").
     */
    getTextWidth (text, font) {
      if (!this.canvasContext) {
        const canvasDom = document.getElementsByTagName('canvas')[0]
        this.canvasContext = canvasDom.getContext('2d')
        this.canvasContext.font = font
      }
      return this.canvasContext.measureText(text).width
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
      return function (rowData, param) {
        const paramId = param.id
        let paramData = rowData[paramId]
        if (!paramData) {
          return ''
        }
        let errorFlag = paramData.errorFlag
        let style = {}
        style.whiteSpace = 'pre-wrap'
        style.textAlign = param.paraName === '指令上注信息' ? 'left' : 'center'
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
        const font = '700 13px -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Hiragino Sans GB,Microsoft YaHei,Helvetica Neue,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol'
        // 计算出的长度 + table cell padding 20px + 1px余量
        return Math.ceil(this.getTextWidth(paraName, font)) + 20 + 1
      }
    },
    getTableHeight () {
      let routerViewContainer = this.innerHeight
      return routerViewContainer - (250 + this.defaultPageHeight)
    }
  },
  watch: {
    options: {
      deep: true,
      handler (newVal, oldVal) {
        this.produceColumns()
      }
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
  ::v-deep .vxe-cell {
    max-height: unset !important;
  }
}
</style>
