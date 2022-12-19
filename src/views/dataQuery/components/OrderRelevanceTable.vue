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
      this.search.pkgCodeList = search.selectedKeys
      this.timeRange = [...search.timeRange]
      this.tablePage.pageSize = 1

      console.log(search, 'search')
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
      this.$EventBus.$emit('switchLoading', 'table', true)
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
        accurateSatelliteTime,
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
        (dateUtil.getEndOfDay(searchEndDate).getTime() -
          dateUtil.getStartOfDay(searchStartDate).getTime()) /
          (size * 86400000)
      )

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
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        )
        endDate = searchEndDate
      } else {
        /* 如果为中间页 */
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        )
        endDate = this.$dateUtil.plusDay(startDate, size)
      }
      // this.$toastUtil.showMessage(`查询时间范围（${this.$dateUtil.formatByDefault(startDate)}==>${this.$dateUtil.formatByDefault(endDate)}）`, 'success', 10000)

      /* 根据查询时间进行参数查询 */
      // let paramIds = selectedParams.map((item) => item.id)
      // let promise = await ParamDataModel.queryForTable(
      //   this.satellite.id,
      //   paramIds,
      //   dataType,
      //   timeType,
      //   [
      //     this.$dateUtil.formatByDefault(startDate),
      //     this.$dateUtil.formatByDefault(endDate),
      //   ],
      //   isShowInstructionInfo,
      //   accurateSatelliteTime
      // )
      // if (!promise.data.status) {
      //   this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
      //   return
      // }
      // let data = promise.data.info
      // if (!Object.keys(data).length) {
      //   this.$toastUtil.showMessage(
      //     `${this.$dateUtil.formatByDefault(startDate)}到${this.$dateUtil.formatByDefault(
      //       endDate
      //     )}之间无历史参数数据！`,
      //     'warning',
      //     10000
      //   )
      // }
      // this.$refs.paramDataTable.reloadData(data)
      // await threadUtil.sleep(100)
      // this.$refs.paramDataTable.scrollTo(0, 0)
      // this.isLoading = false
      // this.$EventBus.$emit('switchLoading', 'table', false)
    },
  },
}
</script>

<style lang="less" scoped></style>
