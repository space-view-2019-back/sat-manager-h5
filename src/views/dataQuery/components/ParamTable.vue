<template>
  <div>
    <ToolBar
      rightAlign="right"
      id="data-query-ToolBar"
      :isInOrbit="selected.isInOrbit"
      :time="this.timeRange"
      @change="timeChange"
    >
      <div slot="right">
        <!-- 在轨时隐藏 -->
        <div class="ToolBar-right" v-if="displayType === 'table'">
          <span>
            <el-checkbox v-model="showSatellite" disabled>星上时间</el-checkbox>
            <el-checkbox v-model="showProject">工程值</el-checkbox>
            <el-checkbox v-model="showCode">源码值</el-checkbox>
          </span>
        </div>
        <div v-else-if="displayType === 'chart'" class="ToolBar-right-chart">
          <span>
            <!-- 曲线分组窗口 -->
            <el-button @click="showCurveGrouping">分组查看</el-button>
            <el-button @click="showParamList">参数列表</el-button>
          </span>
        </div>
      </div>
    </ToolBar>

    <div v-show="displayType === 'table'" :style="{ height: height + 'px' }">
      <vxe-grid
        size="small"
        ref="paramDataTable"
        align="center"
        :height="height"
        :show-overflow="true"
        show-header-overflow="tooltip"
        class="data-table"
        v-loading.body="loading"
        element-loading-background="rgba(255, 255, 255, 0.8)"
        element-loading-spinner="el-icon-loading"
        element-loading-text="参数查询中..."
      >
        <template #pager>
          <vxe-pager
            background
            size="small"
            :loading="loading"
            :current-page="tablePage.currentPage"
            :page-size="tablePage.pageSize"
            :total="tablePage.pageCount"
            align="center"
            :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'PageCount']"
            @page-change="handlePageChange"
          >
            <template #right>
              <div class="page-slot">
                <el-select
                  filterable
                  allow-create
                  default-first-option
                  @change="changePageSize"
                  :value="tablePage.pageSize"
                  size="mini"
                  style="width: 100px"
                >
                  <el-option
                    v-for="item in tablePage.pageSizes"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  ></el-option>
                </el-select>
                <span>当前页共{{ tablePage.totalResult }}条数据</span>
              </div>
            </template>
          </vxe-pager>
        </template>
      </vxe-grid>

      <!-- canvas used to compute column title width ,invisible -->
      <canvas v-show="false" />
    </div>

    <div
      v-show="displayType === 'chart'"
      class="chart"
      :style="{ height: getCurveTableHeight + 'px ' }"
      :class="{ chartMask: showChartMask }"
    >
      <!-- 曲线分组窗口 -->
      <CurveGroupingModal
        :visible.sync="curveGroupingVisible"
        :selected="selected"
        :localStorageKey="localStorageKey"
      />

      <ParamQueryChart
        :defaultPageHeight="getCurveTableHeight"
        :timeRange="timeRange"
        :selected="selected"
        :localStorageKey="localStorageKey"
      />
    </div>
    <ParamListTable :paramListVisible="paramListVisible" :selected="selected" />
  </div>
</template>

<script>
import store from 'store/store'
import FrameDialog from './FrameDialog'
import ToolBar from './ToolBar'
import aitBisesModel from 'api/sat-ait/BaiscModel'
import CurveGroupingModal from './CurveGroupingModal'
import { mapState } from 'vuex'
import dateUtil from 'utils/dateUtil'
import ParamQueryChart from './ParamQueryChart'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import ParamListTable from './ParamListTable'
import { nameComponentMaps, InOrbitComponentMaps } from '../config/nameComponentMaps'

export default {
  components: {
    FrameDialog,
    ToolBar,
    CurveGroupingModal,
    ParamQueryChart,
    ParamListTable,
  },
  props: {
    selected: {
      type: Object,
      default: () => {
        return {
          className: '数据查询',
          name: '参数关联',
          isInOrbit: false,
        }
      },
    },
    height: {
      type: Number,
      default: 0,
    },
  },
  watch: {
    selected: {
      handler: function () {
        /* 切换tab时，重置表格 */
        // this.resetTable()
      },
      deep: true,
    },
  },
  data() {
    return {
      paramListVisible: false,
      showSatellite: true,
      showProject: true,
      showCode: true,

      search: {
        startTime: '',
        endTime: '',
        pkgCodeList: [],
        satelliteOptions: [],
        pkgOptions: [],
        flag: 48, // 48-实时 49-延时
      },
      appendTime: 30,
      curveGroupingVisible: false,
      loading: false,
      timeRange: [],
      tablePage: {
        // 全部
        total: 0,
        currentPage: 1,
        pageCount: 1,
        totalResult: 0,
        pageSize: 1,
        pageSizes: [
          { label: '1天/页', value: 1 },
          { label: '2天/页', value: 2 },
        ],
      },
      canvasDom: null,
    }
  },
  mounted() {
    // 列表查询
    this.$EventBus.$on('onParamTableQuery', (search) => {
      store.commit('dataQuery/SET_DISPLAY_TYPE', 'table')
      this.timeRange = [...search.timeRange]
      this.search = search
      this.computePageCount(this.timeRange)
      this.executeTableQuery(1)
    })
    this.$EventBus.$on('onParamChartQuery', (search) => {
      this.timeRange = [...search.timeRange]
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('onParamTableQuery')
    this.$EventBus.$off('onParamChartQuery')
  },
  methods: {
    showParamList() {
      this.paramListVisible = !this.paramListVisible
    },
    timeChange(time) {
      const [s, e] = time
      const [ns, ne] = this.timeRange
      if (s === ns && e === ne) return
      this.timeRange = [...time]
      this.computePageCount(this.timeRange)
      if (this.displayType === 'table') {
        this.executeTableQuery(1)
      }
    },
    showCurveGrouping() {
      this.curveGroupingVisible = true
    },
    /**
     * 页码改变事件
     */
    async handlePageChange({ currentPage }) {
      this.computePageCount(this.timeRange)
      this.executeTableQuery(currentPage)
    },
    /**
     * 生产表格列
     */
    produceColumns() {
      if (!this.$refs.paramDataTable) {
        setTimeout(() => {
          this.produceColumns()
        }, 500)
        return
      }
      const cols = []
      /* 序号列 */
      cols.push({
        title: '序号',
        type: 'seq',
        width: '70',
      })
      cols.push({
        title: '所属星',
        minWidth: '200',
        slots: {
          default: ({ row }) => {
            return <div>{row.satelliteDesc}</div>
          },
        },
      })

      /* 入库时间 */
      cols.push({
        title: '入库时间',
        field: 'time',
        minWidth: '200',
      })

      const nodes = this.columnList.map((item) => {
        let current = this.search.checkTreeNode.find((node) => node.value === item.code)
        return current
      })
      const isNull = (str) => {
        return str !== 'undefined (undefined)' || str !== ''
      }
      nodes.forEach((node, index) => {
        cols.push({
          title: node?.label,
          minWidth: '200',
          slots: {
            default: ({ row }) => {
              if (!row.paraDataMap) {
                return <div>---</div>
              }
              const current = nodes.filter((n) => row.paraDataMap[n.value])[0] || {}
              const currentData = row.paraDataMap[current.value] || {}
              const { stmBin, stmValue } = currentData
              let value
              if (this.showProject && this.showCode) {
                value = `${stmBin} (${stmValue})`
              } else {
                if (this.showProject) {
                  value = stmBin
                }
                if (this.showCode) {
                  value = stmValue
                }
              }
              value = isNull(value) && isNull(stmBin) && isNull(stmValue) ? value : '/'
              return <div>{value}</div>
            },
          },
        })
      })

      if (this.search.associatedIns) {
        cols.push({
          title: '指令上注信息',
          minWidth: '200',
          slots: {
            default: ({ row }) => {
              if (row.logList && row.logList[0]) {
                const data = row.logList[0] || {}
                return (
                  <div>
                    {data.scSname} {data.scPrej} {data.scNexj}
                  </div>
                )
              }
              if (!row.paraDataMap) {
                return <div>---</div>
              }
            },
          },
        })
      }

      this.$refs.paramDataTable.reloadColumn(cols)
    },
    /**
     * 往前追加时间
     * @param { 0 | 1 } timeRangeIndex, 0-减少 1-增加
     */
    appendTimeFn(timeRangeIndex) {
      if (!this.timeRange[timeRangeIndex]) {
        this.$message.warning('请先选择入库时间后再追加')
        return
      }
      if (isNaN(this.appendTime)) {
        this.$message.warning('请填写追加时间')
        return
      }
      let appendSeconds = 0
      if (timeRangeIndex === 0) {
        /* 向前 */
        appendSeconds = -this.appendTime * 60
      } else {
        /* 向后 */
        appendSeconds = this.appendTime * 60
      }
      const newTime = dateUtil.plusSecond(
        this.timeRange[timeRangeIndex],
        appendSeconds,
        'string'
      )
      this.$set(this.timeRange, timeRangeIndex, newTime)
    },
    /**
     * 更新帧条目（前一条|后一条）
     * 'preSamePackage'、'nextSamePackage'、'prePackage'、'nextPackage'
     * @param {'preSamePackage' | 'nextSamePackage' | 'prePackage' | 'nextPackage'} type
     */
    updateFrameItem(type) {
      let currentIndex
      let currentItem = this.tableDataBackup.find((e, index) => {
        if (e.id === this.currentRow.id) {
          currentIndex = index
          return true
        }
      })
      if (!currentItem) return
      /* 如果是跨包 */
      if (type === 'prePackage') {
        /* 跨包前一条 */
        if (currentIndex > 0) {
          this.currentRow = this.tableDataBackup[currentIndex - 1]
        } else {
          this.$toastUtil.showMessage('当前已经是第一条', 'warning')
        }
      } else if (type === 'nextPackage') {
        /* 跨包后一条 */
        if (currentIndex < this.tableDataBackup.length - 1) {
          this.currentRow = this.tableDataBackup[currentIndex + 1]
        } else {
          this.$toastUtil.showMessage('当前已经是最后一条', 'warning')
        }
      } else if (type === 'preSamePackage') {
        /* 同包前一条 */
        if (currentIndex > 0) {
          let currentItem = this.tableDataBackup.slice(0, currentIndex).find((e) => {
            return e.codeDesc === this.currentRow.codeDesc
          })
          if (currentItem) {
            this.currentRow = currentItem
          } else {
            this.$toastUtil.showMessage('同包前一条不存在', 'success')
          }
        } else {
          this.$toastUtil.showMessage('当前已经是第一条', 'warning')
        }
      } else if (type === 'nextSamePackage') {
        /* 同包前一条 */
        if (currentIndex < this.tableDataBackup.length - 1) {
          let currentItem = this.tableDataBackup
            .slice(currentIndex + 1, this.tableDataBackup.length)
            .find((e) => {
              return e.codeDesc === this.currentRow.codeDesc
            })
          if (currentItem) {
            this.currentRow = currentItem
          } else {
            this.$toastUtil.showMessage('同包后一条不存在', 'success')
          }
        } else {
          this.$toastUtil.showMessage('当前已经是最后一条', 'warning')
        }
      }
    },
    /**
     * 更新帧页码（前一页|后一页）
     * @param {'prePage' | 'nextPage'} type
     */
    async updateFramePage(type) {
      let currentPage = this.tablePage.currentPage
      if (type === 'prePage') {
        if (currentPage === 1) {
          this.$toastUtil.showMessage('当前已经是第一页')
        } else {
          this.tablePage.currentPage = currentPage - 1
          await this.executeTableQuery(currentPage - 1)
          this.currentRow = this.tableDataBackup[0] || {}
        }
      } else {
        if (currentPage === this.tablePage.pageCount) {
          this.$toastUtil.showMessage('当前已经是最后一页')
        } else {
          this.tablePage.currentPage = currentPage + 1
          await this.executeTableQuery(currentPage + 1)
          this.currentRow = this.tableDataBackup[0] || {}
        }
      }
    },
    /**
     * 页码大小改变
     */
    changePageSize(value) {
      const pageSize = parseInt(value)
      if (pageSize && !isNaN(pageSize)) {
        this.tablePage.pageSize = pageSize
      } else {
        this.$toastUtil.showMessage('页码设置格式不规范，必须以数字开头', 'warning')
        this.tablePage.pageSize = 1
        return
      }
      this.executeTableQuery(this.tablePage.currentPage)
    },
    /**
     * 打开遥测帧详情
     */
    openFrameDialog(row) {
      this.type = 'frame'
      this.$refs.frameDialogRef?.openDialog()
      this.currentRow = row
    },
    /**
     * 打开遥测包详情
     */
    openPackageDialog(row, item) {
      this.type = 'package'
      this.$refs.frameDialogRef?.openDialog()
      this.currentRow = row
      this.$set(this.currentRow, 'currentPackageName', item)
    },
    /**
     * 计算分页信息, 计算pageCount
     */
    computePageCount(timeRange) {
      /* 如果是00:00:00开始的，天数 */
      const days = dateUtil.duration(timeRange[0], timeRange[1], 'days', true)
      if (Number.isInteger(days)) {
        /* 如果是整数天 */
        if (timeRange[1].includes('00:00:00')) {
          this.tablePage.pageCount = days
        } else {
          this.tablePage.pageCount = days + 1
        }
      } else {
        /* 如果是非整数天 */
        if (timeRange[1].includes('00:00:00')) {
          this.tablePage.pageCount = Math.floor(days) + 1
        } else if (dateUtil.compareTimeOnly(timeRange[0], timeRange[1])) {
          /* 开始日期的时间早于结束日期的时间 */
          this.tablePage.pageCount = Math.floor(days) + 1
        } else if (!dateUtil.compareTimeOnly(timeRange[0], timeRange[1])) {
          /* 开始日期的时间晚于结束日期的时间 */
          this.tablePage.pageCount = Math.floor(days) + 2
        }
      }
    },
    /**
     * 查询
     */
    async executeTableQuery(current) {
      this.loading = true
      // /* 根据页码计算当前页的时间范围 */
      const timeRange = this.computeTimeRangeByPage(current)
      this.search.startTime = timeRange[0]
      this.search.endTime = timeRange[1]
      this.tablePage.totalResult = 0
      let res
      // 在轨
      if (this.selected.isInOrbit) {
        // const query = {
        //   satelliteId: '9',
        //   paramIds: this.search.selectedKeys.map((n) => n.id),
        //   searchTimeRange: [this.search.startTime, this.search.endTime],
        //   timeType: 2,
        //   paramType: 1,
        //   showInstructionInfo: this.search.associatedIns,
        //   accurateSatelliteTime: this.search.accurate,
        // }
        // res = await ParamDataModel.queryTable(query)
        const query = {
          paramCodeList: this.search.selectedKeys,
          startTime: this.search.startTime,
          endTime: this.search.endTime,
          flag: this.search.frameType,
          showInstructionInfo: this.search.associatedIns,
          accurateSatelliteTime: this.search.accurate,
        }
        res = await aitBisesModel.getListForTable(query)
      } else {
        const query = {
          paramCodeList: this.search.selectedKeys,
          startTime: this.search.startTime,
          endTime: this.search.endTime,
          flag: this.search.frameType,
          showInstructionInfo: this.search.associatedIns,
        }
        res = await aitBisesModel.getListForTable(query)
      }

      if (!res.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${res.data.msg}`)
        return
      }

      this.columnList = res.data.info.columnList
      this.produceColumns()
      this.loading = false

      let data = res.data.info.paraList
      this.tableDataBackup = data
      if (!data.length) {
        this.$toastUtil.showMessage(
          `${timeRange[0]}到${timeRange[1]}之间无历史参数数据！`,
          'warning'
        )
      }
      this.tablePage.totalResult = data.length
      this.$refs.paramDataTable.reloadData(data)
      this.loading = false
    },
    /**
     * 根据页码计算当前需要查询的时间范围
     */
    computeTimeRangeByPage(current) {
      /* 根据当前页数计算时间 */
      let startDate = null
      let endDate = null
      let searchStartDate = new Date(this.timeRange[0])
      let searchEndDate = new Date(this.timeRange[1])
      let size = this.tablePage.pageSize
      this.tablePage.currentPage = current
      /* 获取总天数 */
      if (current === 1) {
        /* 如果当前为第一页 */
        startDate = searchStartDate
        endDate = dateUtil.getStartOfDay(dateUtil.plusDay(startDate, size))
        if (searchEndDate.getTime() < endDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate
        }
      } else if (current === this.tablePage.pageCount) {
        /* 如果当前为最后一页 */
        let date = dateUtil.plusDay(searchStartDate, size * (current - 1))
        startDate = dateUtil.getStartOfDay(date)
        endDate = searchEndDate
      } else {
        /* 如果为中间页 */
        let date = dateUtil.plusDay(searchStartDate, size * (current - 1))
        startDate = dateUtil.getStartOfDay(date)
        endDate = dateUtil.plusDay(startDate, size)
      }
      return [dateUtil.formatByDefault(startDate), dateUtil.formatByDefault(endDate)]
    },
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
      showChartMask: (state) => state.dataQuery.showChartMask,
    }),
    getCurveTableHeight() {
      if (this.paramListVisible) {
        return this.height - 230
      }
      return this.height
    },
    localStorageKey() {
      if (this.selected.isInOrbit) {
        return InOrbitComponentMaps[this.selected.name].localStorageKey
      }
      return nameComponentMaps[this.selected.name].localStorageKey
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep(.ToolBar-right) {
  margin-right: 20px;
  height: 100%;
  padding-top: 10px;
}

::v-deep(.ToolBar-right-chart) {
  margin-right: 20px;
  height: 100%;
}

.chart {
  height: 90%;
  background-color: #fff;
}

.main-container {
  .tool-bar {
    height: 38px;
    border: 1px solid #eee;
    background-color: #fff;
    display: flex;
    align-items: center;
    .startTime,
    .endTime {
      margin-left: 28px;
      span:first-child {
        font-weight: 600;
      }
    }
    .append-time {
      width: 250px;
      display: flex;
      align-items: center;
      margin-left: 60px;
      span:first-child {
        font-weight: 600;
      }
      span:not(:first-child) {
        margin-left: 10px;
      }
      .el-input {
        width: 75px;
        /deep/.el-input__inner {
          text-align: center;
        }
      }
      .button-reduce {
        position: relative;
        margin-left: 15px;
        .button-reduce-icon:hover + .button-reduce-hover {
          display: block;
          z-index: 1;
        }
        .button-reduce-hover {
          display: none;
          position: absolute;
          width: 28px;
          height: 10px;
          bottom: -18px;
          right: -6px;
          border: 1px solid #808080;
          text-align: center;
          span {
            position: relative;
            top: -7px;
            left: 1px;
            display: inline-block;
            color: #808080;
            font-size: 12px;
            transform: scale(0.7);
            transform-origin: 50% 50%;
          }
        }
      }
      .button-increase {
        position: relative;
        .button-increase-icon:hover + .button-increase-hover {
          display: block;
          z-index: 1;
        }
        .button-increase-hover {
          display: none;
          position: absolute;
          width: 28px;
          height: 10px;
          bottom: -18px;
          left: -1px;
          border: 1px solid #808080;
          text-align: center;
          span {
            position: relative;
            top: -7px;
            left: 1px;
            display: inline-block;
            color: #808080;
            font-size: 12px;
            transform: scale(0.7);
            transform-origin: 50% 50%;
          }
        }
      }
      .button-increase {
        position: relative;
        margin-left: 6px;
      }
      .el-button {
        width: 16px;
        height: 23px;
        font-size: 20px;
        padding: 0;
        color: #383838;
        &:hover {
          color: #409eff;
        }
      }
    }
  }

  .table {
    height: calc(100% - 97px);
    /deep/.vxe-header--row {
      .vxe-header--column:not(:first-child) {
        border-left: 1px solid #d9dddf;
      }
    }
    .column-frame {
      cursor: pointer;
      &:hover {
        color: #409eff;
      }
    }
    /deep/.el-button {
      padding: 0;
      margin: 0 6px 0 0;
      color: #383838;
      &:hover {
        color: #409eff;
      }
    }
    .page-slot {
      display: flex;
      span {
        margin-left: 10px;
      }
    }
  }
}

.chartMask {
  position: relative;
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 10;
    background-color: rgba(255, 255, 255, 0.432);
  }
}
</style>
