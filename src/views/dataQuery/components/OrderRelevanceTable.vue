<template>
  <div v-if="displayType === 'table'">
    <ToolBar
      rightAlign="right"
      id="data-query-ToolBar"
      @change="timeChange"
      :time="this.timeRange"
    >
      <div slot="right">
        <div class="ToolBar-right">
          显示选项:
          <el-checkbox v-model="showSatellite" disabled>星上时间</el-checkbox>
          <el-checkbox v-model="showProject">工程值</el-checkbox>
          <el-checkbox v-model="showCode">源码值</el-checkbox>
        </div>
      </div>
    </ToolBar>
    <vxe-grid
      size="small"
      ref="paramDataTable"
      :height="height"
      show-overflow="tooltip"
      show-header-overflow="tooltip"
      class="data-table"
      :row-config="{ height: 50 }"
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
  </div>
</template>

<script>
import { mapState } from 'vuex'
import ToolBar from './ToolBar'
import dateUtil from 'utils/dateUtil'
import BasicModel from 'api/sat-ait/BaiscModel'

export default {
  components: { ToolBar },
  props: {
    height: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      showSatellite: true,
      showProject: true,
      showCode: true,

      search: {},
      loading: false,
      timer: '',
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
      timeRange: [],
    }
  },
  beforeDestroy() {
    this.$EventBus.$off('onParamTableQuery')
  },
  mounted() {
    this.$EventBus.$on('onParamTableQuery', (search) => {
      this.$EventBus.$emit('switchLoading', 'table', true)
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.search = search
        this.timeRange = [...search.timeRange]
        this.tablePage.pageSize = 1
        this.computePageCount(this.timeRange)
        this.queryByCondition(1)
      }, 500)
    })
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
    }),
  },
  methods: {
    timeChange(time) {
      const [s, e] = time
      const [ns, ne] = this.timeRange
      console.log(this.timeRange, time)
      if (s === ns && e === ne) return
      this.timeRange = [...time]
      this.computePageCount(this.timeRange)
      this.queryByCondition(1)
    },
    /**
     * 页码改变事件
     */
    async handlePageChange({ currentPage }) {
      this.queryByCondition(currentPage)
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
      this.queryByCondition(this.tablePage.currentPage)
    },
    /**
     * 查询表格数据
     */
    async queryByCondition(current) {
      this.loading = true
      /* 根据页码计算当前页的时间范围 */
      const timeRange = this.computeTimeRangeByPage(current)
      this.search.startTime = timeRange[0]
      this.search.endTime = timeRange[1]
      this.tablePage.totalResult = 0

      const query = {
        mainGuidList: this.search.orderTree.orderTree,
        subGuidList: this.search.orderTree.telemeterTree,
        startTime: this.search.startTime,
        endTime: this.search.endTime,
        joinTime: this.search.associatedSeconds,
      }

      const promise = await BasicModel.getJoinParam(query)
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
        this.$EventBus.$emit('switchLoading', 'table', false)
        this.loading = false
        return
      }

      const data = promise.data.info
      this.loading = false
      this.$EventBus.$emit('switchLoading', 'table', false)
      // this.tableDataBackup = data
      if (!data.logList.length) {
        this.$toastUtil.showMessage(
          `${timeRange[0]}到${timeRange[1]}之间无历史参数数据！`,
          'warning'
        )
      }
      this.tablePage.totalResult = data.logList.length
      this.$refs.paramDataTable.reloadData(data.logList)
      this.produceColumns(data.columnList)
    },
    /**
     * 生产表格列
     */
    produceColumns(columnList = []) {
      const cols = []
      /* 序号列 */
      cols.push({
        title: '序号',
        type: 'seq',
        Width: '70',
      })
      /* 所属卫星 */
      cols.push({
        title: '所属星',
        field: 'satelliteDesc',
        minWidth: '200',
        filterMethod: ({ value, row, column }) => {
          console.log(row)
          return row.satelliteDesc?.toLowerCase().indexOf(value) > -1
        },
      })
      /* 入库时间 */
      cols.push({
        title: '入库时间',
        field: 'scItime',
        minWidth: '200',
      })
      /* 包名称 */
      cols.push({
        title: '指令代号',
        field: 'scScode',
        minWidth: '150',
      })
      /* 指令名称 */
      cols.push({
        title: '指令名称',
        width: '200',
        field: 'scSname',
      })

      columnList.forEach((item) => {
        cols.push({
          title: item.code + '_' + item.name,
          minWidth: '100',
          slots: {
            default: ({ row }) => {
              const { stmBin, stmValue } = row.paraDataGroup[item.code] || {}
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
              value =
                value !== 'undefined (undefined)' && stmBin && stmValue && value
                  ? value
                  : '/'
              return <div>{value}</div>
            },
          },
        })
      })

      cols.push({
        title: '指令上注信息',
        width: '200',
        slots: {
          default: ({ row }) => {
            return (
              <div>
                <div>
                  {row.scSname} {row.scNexj}
                </div>
                <div>
                  {row.scSname} {row.scPrej}
                </div>
              </div>
            )
          },
        },
      })

      this.$refs.paramDataTable.reloadColumn(cols)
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
}
</script>

<style lang="scss" scoped>
::v-deep(.ToolBar-right) {
  margin-right: 20px;
  height: 100%;
  padding-top: 10px;
}
</style>
