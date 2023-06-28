<template>
  <div class="main-container">
    <!-- 工具栏 -->
    <div class="tool-bar">
      <div class="startTime" v-if="!selected.isInOrbit">
        <span>开始时间：</span>
        <span>
          {{ timeRange && timeRange[0] ? timeRange[0] : '0000-00-00 00:00:00' }}
        </span>
      </div>
      <div class="endTime" v-if="!selected.isInOrbit">
        <span>结束时间：</span>
        <span>
          {{ timeRange && timeRange[1] ? timeRange[1] : '0000-00-00 00:00:00' }}
        </span>
      </div>
      <div class="checkbox-group" v-if="selected.isInOrbit">
        <span>显示选项：</span>
        <el-checkbox v-model="options.showStmStime" :disabled="options.stmStimeDisabled">
          星上时间
        </el-checkbox>
        <el-checkbox v-model="options.showStItime" :disabled="options.stItimeDisabled">
          入库时间
        </el-checkbox>
      </div>
      <div class="append-time" v-if="!selected.isInOrbit">
        <span>追加时间：</span>
        <el-input v-model.number="appendTime" size="mini" :min="1" :max="9999"></el-input>
        <span>分钟</span>
        <div class="button-reduce">
          <el-button
            class="button-reduce-icon"
            type="text"
            icon="el-icon-caret-left"
            @click="appendTimeFn(0)"
          ></el-button>
          <div class="button-reduce-hover"><span>减少</span></div>
        </div>
        <div class="button-increase">
          <el-button
            class="button-increase-icon"
            type="text"
            icon="el-icon-caret-right"
            @click="appendTimeFn(1)"
          ></el-button>
          <div class="button-increase-hover"><span>增加</span></div>
        </div>
      </div>
    </div>
    <!-- 表格 -->
    <div class="table" :class="{'table__no-header' : !isShowHeaderAndAside}">
      <vxe-grid
        ref="paramDataTable"
        v-bind="gridOptions"
        :loading="loading"
        @scroll="scrollTable"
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
                <span v-show="hasNext" class="has-next-tip">滚动到底部继续加载数据</span>
              </div>
            </template>
          </vxe-pager>
        </template>
      </vxe-grid>
    </div>
    <!-- 遥测帧dialog -->
    <FrameDetailsDialog ref="detailsDialogRef" />
    <FrameDialogByFrame ref="packageRef" />
  </div>
</template>

<script>
import FrameDetailsDialog from './FrameDetailsDialog'
import FrameDialogByFrame from './FrameDialogByFrame'
import BaiscModel from 'api/sat-ait/BaiscModel'
import dateUtil from 'utils/dateUtil'
import { mapState } from 'vuex'


export default {
  components: { FrameDetailsDialog, FrameDialogByFrame },
  props: {
    selected: {
      type: Object,
      default: () => {
        return {
          className: '数据查询',
          name: '参数关联',
        }
      },
    },
  },
  watch: {
    selected: {
      handler: function () {
        /* 切换tab时，重置表格 */
        this.resetTable()
      },
      deep: true,
    },
  },
  data() {
    return {
      search: {
        startTime: '',
        endTime: '',
        pkgCodeList: [],
        satelliteOptions: [],
        pkgOptions: [],
        flag: 48, // 48-实时 49-延时
      },
      appendTime: 30,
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
      loading: false,
      gridOptions: {
        border: 'outer',
        resizable: true,
        height: 'auto',
        align: 'center',
        columnConfig: { resizable: true },
        showOverflow: true,
      },
      /* 表格数据备份 */
      tableDataBackup: [],
      currentRow: null,
      currentPkg: null,
      options: {
        showStmStime: false, // 星上时间
        showStItime: false, // 入库时间
        stmStimeDisabled: true,
        stItimeDisabled: true,
      },
      actualCurrentPage: 1, // 当前分页真实页码
      hasNext: false, // 下一页是否存在
    }
  },
  computed: {
    ...mapState({
      isShowHeaderAndAside: state => state.commonState.isShowHeaderAndAside
    })
  },
  mounted() {
    this.$EventBus.$on('changeTimeRange', (timeRange) => {
      this.timeRange = timeRange ? [...timeRange] : []
    })
    this.$EventBus.$on('onParamTableQuery', (search) => {
      this.search = search
      this.search.pkgCodeList = search.selectedKeys
      this.timeRange = [...search.timeRange]
      this.tablePage.pageSize = 1
      if (search.timeType === 1) {
        /* 星上时间 */
        this.options.showStmStime = true
        this.options.showStItime = false
        this.options.stmStimeDisabled = true
        this.options.stItimeDisabled = false
      } else {
        /* 入库时间 */
        this.options.showStmStime = false
        this.options.showStItime = true
        this.options.stmStimeDisabled = false
        this.options.stItimeDisabled = true
      }
      this.computePageCount(this.timeRange)
      this.produceColumns()
      this.actualCurrentPage = 1
      this.executeTableQuery(1)
    })
    this.$EventBus.$on('updateFrame', ({ type, from }) => {
      /* type: 'preSamePackage'、'nextSamePackage'、'prePackage'、'nextPackage' */
      this.updateFrameItem({ type, from })
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('changeSatellite')
    this.$EventBus.$off('changeTimeRange')
    this.$EventBus.$off('onParamTableQuery')
    this.$EventBus.$off('updateFrame')
  },
  methods: {
    /**
     * 重置表格
     */
    resetTable() {
      Object.assign(this.$data, this.$options.data())
      this.$refs.paramDataTable.reloadColumn([])
    },
    /**
     * 生产表格列
     */
    produceColumns() {
      const cols = []
      /* 序号列 */
      cols.push({
        title: '序号',
        type: 'seq',
        width: '70',
      })
      /* 所属卫星 */
      cols.push({
        title: '所属星',
        field: 'satelliteDesc',
        width: '220',
        // filters: this.search.satelliteOptions,
        // filterMethod: ({ value, row, column }) => {
        //   return row.satelliteDesc?.toLowerCase().indexOf(value) > -1
        // },
      })
      /* 入库时间 */
      cols.push({
        title: '入库时间',
        field: 'sdItime',
        width: '220',
      })
      /* 帧长度 */
      cols.push({
        title: '帧长度',
        width: '160',
        slots: {
          default: ({ row }) => {
            return [<div>{row.sdBin.length / 2}</div>]
          },
        },
      })
      /* 实时/延时 */
      cols.push({
        title: '实时/延时',
        field: 'stFlag',
        width: '160',
        filters: [
          {
            label: '实时',
            value: 48,
          },
          {
            label: '延时',
            value: 49,
          },
        ],
        slots: {
          default: ({ row }) => {
            if (row.flag === 48) {
              return '实时'
            } else if (row.flag === 49) {
              return '延时'
            }
          },
        },
      })
      /* 帧计数 */
      cols.push({
        title: '帧计数',
        field: 'count',
        width: '160',
      })
      /* 正常/异常 */
      cols.push({
        title: '正常/异常',
        width: '160',
        filters: [
          {
            label: '异常',
            value: true,
          },
          {
            label: '正常',
            value: false,
          },
        ],
        filterMethod: ({ value, row }) => {
          return row.error === value
        },
        slots: {
          default: ({ row }) => {
            return [<div>{row.error ? '异常' : '正常'}</div>]
          },
        },
      })
      /* 帧数据 */
      cols.push({
        title: '帧数据',
        minWidth: '200',
        slots: {
          default: ({ row }) => {
            return [
              <el-button
                type="text"
                style={[{ 'font-weight': 400 }, { color: row.error ? 'red' : '' }]}
                onClick={() => this.openFrameDialog(row)}
              >
                {row.sdBin}
              </el-button>,
            ]
          },
        },
      })
      /* 遥测包数据 */
      if (this.search.queryPkg) {
        cols.push({
          title: '遥测包数据',
          minWidth: '200',
          slots: {
            default: ({ row }) => {
              if (row.pkgList && row.pkgList.length) {
                return row.pkgList?.map((e) => {
                  return (
                    <el-button
                      type="text"
                      style={[{ 'font-weight': 400 }, { color: e.error ? 'red' : '' }]}
                      onClick={() => this.openPackageDialog(row, e)}
                    >
                      {e.stCode}
                    </el-button>
                  )
                })
              } else {
                return '-'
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
      this.computePageCount(this.timeRange)
      // 追加时间，当前页内容不变
      // this.executeTableQuery(this.tablePage.currentPage)
    },
    /**
     * 更新帧条目（前一条|后一条）
     * 'preSamePackage'、'nextSamePackage'、'prePackage'、'nextPackage'
     * @param {'preSamePackage' | 'nextSamePackage' | 'prePackage' | 'nextPackage'} type
     */
    updateFrameItem({ type, from }) {
      let currentIndex
      let currentItem = this.tableDataBackup.find((e, index) => {
        if (e.guId === this.currentRow.guId) {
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
          return
        }
      } else if (type === 'nextPackage') {
        /* 跨包后一条 */
        if (currentIndex < this.tableDataBackup.length - 1) {
          this.currentRow = this.tableDataBackup[currentIndex + 1]
        } else {
          this.$toastUtil.showMessage('当前已经是最后一条', 'warning')
          return
        }
      } else if (type === 'preSamePackage') {
        /* 同包前一条, 从后往前找 */
        if (currentIndex > 0) {
          let currentItem = this.tableDataBackup
            .slice(0, currentIndex)
            .reverse()
            .find((e) => {
              return e.satelliteDesc === this.currentRow.satelliteDesc
            })
          if (currentItem) {
            this.currentRow = currentItem
          } else {
            this.$toastUtil.showMessage('同包前一条不存在', 'success')
            return
          }
        } else {
          this.$toastUtil.showMessage('当前已经是第一条', 'warning')
          return
        }
      } else if (type === 'nextSamePackage') {
        /* 同包前一条 */
        if (currentIndex < this.tableDataBackup.length - 1) {
          let currentItem = this.tableDataBackup
            .slice(currentIndex + 1, this.tableDataBackup.length)
            .find((e) => {
              return e.satelliteDesc === this.currentRow.satelliteDesc
            })
          if (currentItem) {
            this.currentRow = currentItem
          } else {
            this.$toastUtil.showMessage('同包后一条不存在', 'success')
            return
          }
        } else {
          this.$toastUtil.showMessage('当前已经是最后一条', 'warning')
          return
        }
      }
      if (from === 'byDetails') {
        // 来自FrameDetailsDialog.vue组件的事件
        this.$refs.detailsDialogRef?.openDialog(this.currentRow)
      } else if (from === 'byFrame') {
        // 来自FrameDialogByFrame.vue组件的事件
        this.currentPkg = this.currentRow.pkgList ? this.currentRow.pkgList[0] : null
        this.$refs.packageRef?.openDialog(this.currentRow, this.currentPkg)
      }
    },
    /**
     * 更新帧页码（前一页|后一页）
     * @param {'prePage' | 'nextPage'} type
     */
    // async updateFramePage(type) {
    //   let currentPage = this.tablePage.currentPage
    //   if (type === 'prePage') {
    //     if (currentPage === 1) {
    //       this.$toastUtil.showMessage('当前已经是第一页')
    //     } else {
    //       this.tablePage.currentPage = currentPage - 1
    //       await this.executeTableQuery(currentPage - 1)
    //       this.currentRow = this.tableDataBackup[0] || {}
    //     }
    //   } else {
    //     if (currentPage === this.tablePage.pageCount) {
    //       this.$toastUtil.showMessage('当前已经是最后一页')
    //     } else {
    //       this.tablePage.currentPage = currentPage + 1
    //       await this.executeTableQuery(currentPage + 1)
    //       this.currentRow = this.tableDataBackup[0] || {}
    //     }
    //   }
    // },
    /**
     * 页码改变事件
     */
    async handlePageChange({ currentPage }) {
      this.computePageCount(this.timeRange)
      this.actualCurrentPage = 1
      this.executeTableQuery(currentPage)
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
      this.actualCurrentPage = 1
      this.$refs.paramDataTable.scrollTo(0, 0)
      this.executeTableQuery(this.tablePage.currentPage)
    },
    /**
     * 打开遥测帧详情
     */
    openFrameDialog(row) {
      this.$refs.detailsDialogRef?.openDialog(row)
      this.currentRow = row
    },
    /**
     * 打开遥测包详情
     */
    openPackageDialog(row, pkg) {
      this.currentRow = row
      this.currentPkg = pkg
      this.$refs.packageRef?.openDialog(row, pkg)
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
      // this.produceColumns()
      /* 根据页码计算当前页的时间范围 */
      const timeRange = this.computeTimeRangeByPage(current)
      this.search.startTime = timeRange[0]
      this.search.endTime = timeRange[1]
      this.tablePage.totalResult = 0
      const search = {
        currentPage: this.actualCurrentPage,
        pageSize: 1000,
        satelliteIdList: this.search.selectedKeys,
        flag: this.search.frameType,
        startTime: this.search.startTime,
        endTime: this.search.endTime,
        queryPkg: this.search.queryPkg,
      }
      const promise = await BaiscModel.getListFramePage(search)
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
        return
      }
      let { hasNext, records } = promise.data.info
      if (this.actualCurrentPage === 1) {
        this.tableDataBackup = records
      } else {
        // 其它页追加到第一页
        this.tableDataBackup = this.tableDataBackup.concat(records)
      }
      this.hasNext = hasNext
      if (this.tableDataBackup && !this.tableDataBackup.length) {
        this.$toastUtil.showMessage(
          `${timeRange[0]}到${timeRange[1]}之间无历史参数数据！`,
          'warning'
        )
      }
      this.tablePage.totalResult = this.tableDataBackup.length
      this.$refs.paramDataTable.reloadData(this.tableDataBackup)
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
    /**
     * 表格滚动
     */
    async scrollTable(e) {
      if (!this.hasNext) return
      const table = document.getElementsByClassName('vxe-table--body-wrapper')[0]
      const tolerance = 10
      if (e.scrollTop > e.scrollHeight - table.clientHeight - tolerance) {
        this.hasNext = false
        this.actualCurrentPage++
        await this.executeTableQuery(this.tablePage.currentPage)
        this.$refs.paramDataTable.scrollTo(0, e.scrollTop)
      }
    },
  },
}
</script>
<style rel="stylesheet/scss" lang="scss" scoped>
.main-container {
  .tool-bar {
    height: 38px;
    border: 1px solid #eee;
    background-color: #fff;
    display: flex;
    align-items: center;
    .startTime,
    .endTime,
    .checkbox-group {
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
        ::v-deep .el-input__inner {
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
      // .el-button {
      //   width: 16px;
      //   height: 23px;
      //   font-size: 20px;
      //   padding: 0;
      //   color: #383838;
      //   &:hover {
      //     color: #409eff;
      //   }
      // }
    }
  }

  .table {
    height: calc(100% - 97px);
    ::v-deep .vxe-header--row {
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
    .page-slot {
      display: flex;
      span {
        margin-left: 10px;
      }
      .has-next-tip {
        margin-left: 30px;
        color: #409eff;
        animation: mymove 10s ease-in-out infinite alternate;
      }
      @keyframes mymove {
        0% {
          transform: scale(1);
        }
        25% {
          transform: scale(0.9);
        }
        50% {
          transform: scale(1);
        }
        75% {
          transform: scale(0.9);
        }
        100% {
          transform: scale(1);
        }
      }
    }
  }
  .table__no-header {
    height: calc(100% - 47px);
  }
}
</style>
