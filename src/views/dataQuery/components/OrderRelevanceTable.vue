<template>
  <div v-if="displayType === 'table'">
    <ToolBar rightAlign="right" id="data-query-ToolBar" @change="timeChange" />
    <vxe-grid
      size="small"
      ref="paramDataTable"
      :height="height"
      show-overflow="tooltip"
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
      search: {},
      loading: false,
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
    }
  },
  mounted() {
    this.$EventBus.$on('onParamTableQuery', (search) => {
      this.search = search

      this.timeRange = [...search.timeRange]
      this.tablePage.pageSize = 1
      this.computePageCount(this.timeRange)
      this.queryByCondition(1)
    })
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
    }),
  },
  methods: {
    timeChange(time) {
      console.log(time)
    },
    /**
     * 页码改变事件
     */
    async handlePageChange({ currentPage }) {},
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
      console.log(current)
      this.produceColumns()
      this.loading = true
      /* 根据页码计算当前页的时间范围 */
      const timeRange = this.computeTimeRangeByPage(current)
      console.log(timeRange)
      this.search.startTime = timeRange[0]
      this.search.endTime = timeRange[1]
      this.tablePage.totalResult = 0
      console.log(this.search, '----------');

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
        return
      }
      let data = promise.data.info
      this.tableDataBackup = data
      if (!data.length) {
        this.$toastUtil.showMessage(
          `${timeRange[0]}到${timeRange[1]}之间无历史参数数据！`,
          'warning'
        )
      }
      this.tablePage.totalResult = data.length
      console.log(data)
      this.$refs.paramDataTable.reloadData(data)
      this.loading = false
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
        minWidth: '70',
      })
      /* 所属卫星 */
      cols.push({
        title: '所属星',
        field: 'satelliteDesc',
        minWidth: '200',
        filters: this.search.satelliteOptions,
        filterMethod: ({ value, row, column }) => {
          return row.satelliteDesc?.toLowerCase().indexOf(value) > -1
        },
      })
      /* 入库时间 */
      cols.push({
        title: '入库时间',
        field: 'stItime',
        minWidth: '200',
      })
      /* 包名称 */
      cols.push({
        title: '包名称',
        field: 'codeDesc',
        minWidth: '150',
        filters: this.search.pkgOptions,
      })
      /* 实时/延时 */
      cols.push({
        title: '实时/延时',
        field: 'stFlag',
        minWidth: '150',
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
            if (row.stFlag === 48) {
              return '实时'
            } else if (row.stFlag === 49) {
              return '延时'
            }
          },
        },
      })
      /* 帧长度 */
      cols.push({
        title: '包长度',
        width: '200',
        slots: {
          default: ({ row }) => {
            return [<div>{row.stBin.length / 2}</div>]
          },
        },
      })
      /* 帧数据 */
      cols.push({
        title: '包数据',
        minWidth: '200',
        slots: {
          default: ({ row }) => {
            return [
              <el-button
                type="text"
                style="font-weight:400"
                onClick={() => this.openFrameDialog(row)}
              >
                {row.stBin}
              </el-button>,
            ]
          },
        },
      })
      console.log(cols)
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
      console.log(this.timeRange, current, 'this.timeRange');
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

      console.log([startDate, endDate], '0000');
      return [dateUtil.formatByDefault(startDate), dateUtil.formatByDefault(endDate)]
    },
  },
}
</script>

<style lang="less" scoped></style>
