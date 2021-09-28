<template>
  <div class="task-management-telemetry-plan-display__main_container">
    <u-table ref="planTable" :height="getTableHeight" show-body-overflow="tooltip"
             :border="false" fit stripe beautifyTable size="small"
             :row-class-name="markPassingTask" :data-changes-scroll-top="false">
      <u-table-column align="center" type="index" label="序号" width="55"/>
      <u-table-column align="center" label="代号" prop="code" min-width="150"/>
      <u-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="80"/>
      <u-table-column align="center" label="站点" prop="stationInfo.name" min-width="70"/>
      <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="145"/>
      <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="145"/>
      <u-table-column align="center" label="实际开始时间" min-width="145">
        <template slot-scope="scope">
          <span v-if="scope.row.actualStartTime">{{ scope.row.actualStartTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="实际结束时间" min-width="145">
        <template slot-scope="scope">
          <span v-if="scope.row.actualEndTime">{{ scope.row.actualEndTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="计划时长(min)" prop="scheduledDuration" min-width="100"/>
      <u-table-column align="center" label="最高仰角(°)" prop="maxElevation" min-width="85"/>
      <u-table-column align="center" label="值班人员" min-width="95">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.caretakerUser" :content="'手机号:'+scope.row.caretakerUser.mobile"
                      placement="bottom">
            <el-tag v-text="scope.row.caretakerUser.nickname"/>
          </el-tooltip>
          <span v-else style="color: gray" v-text="'暂未设定'"/>
        </template>
      </u-table-column>
      <u-table-column
        label="任务详情"
        align="center"
        min-width="80">
        <template slot-scope="{row}">
          <el-link
            type="primary"
            @click="showDetailDialog(row)">
            查看详情
          </el-link>
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" min-width="95">
        <template slot-scope="scope">
          <el-button type="primary" @click="editTelemetryPlan(scope.row)">管理</el-button>
        </template>
      </u-table-column>
    </u-table>

    <!-- Pagination -->
    <div class="telemetry-plan__pagination-container">
      <el-pagination
        background
        layout="total,prev, pager, next,jumper"
        :page-size="table.page.size"
        :total="table.page.total"
        :current-page.sync="table.page.current"
        @current-change="getPlansByConditionPaging(table.page.current)"/>
    </div>

    <PlanEditDialog/>
    <DetailDialog ref="detailDialog"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import DetailDialog from './DetailDialog'
import PlanEditDialog from './PlanEditDialog'
import TaskPlanModel from 'api/sat-task/TaskPlanModel'
import heightMinix from 'utils/heightMinix'

export default {
  components: {
    PlanEditDialog,
    DetailDialog
  },
  mixins: [heightMinix],
  data () {
    return {
      table: {
        updateIntervalId: null,
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        }
      }
    }
  },
  mounted () {
    this.getPlansByConditionPaging(1)
    /* 开启个定时器更新页面圈次数据,否则卫星过境/出境页面不更新标记 */
    this.table.updateIntervalId = setInterval(() => {
      this.getPlansByConditionPaging(this.table.page.current)
    }, 3000)
    this.$EventBus.$on('refreshTelemetryPlanTable', () => {
      this.getPlansByConditionPaging(1)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshTelemetryPlanTable')
    if (this.table.updateIntervalId) {
      clearInterval(this.table.updateIntervalId)
    }
  },
  methods: {
    async getPlansByConditionPaging (current) {
      this.table.page.current = current
      let promise = await TaskPlanModel.getPlansByConditionPaging(this.satellite.id, this.condition.taskType
        , this.condition.timeRange ? this.condition.timeRange[0] : null
        , this.condition.timeRange ? this.condition.timeRange[1] : null
        , null, null, this.table.page)
      let page = promise.data.info
      this.table.data = page.records
      this.table.page.total = page.total
      this.$refs.planTable.reloadData(this.table.data)
    },
    /**
     * 标明正过境圈次
     */
    markPassingTask (row) {
      let rowData = this.table.data[row.rowIndex]
      if (rowData.actualStartTime && !rowData.actualEndTime) {
        return 'passing-task'
      }
    },
    editTelemetryPlan (row) {
      this.$EventBus.$emit('showTelemetryPlanDialog', row)
    },
    showDetailDialog (plan) {
      this.$refs.detailDialog.showDialog(plan)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite,
      condition: state => state.taskManagement.condition
    }),
    getTableHeight () {
      // let routerViewHeight = document.getElementsByClassName('el-main')[0].offsetHeight
      // return routerViewHeight * 0.86 - 40
      return this.innerHeight - 215
    }
  },
  watch: {
    condition: {
      handler (newVal, oldVal) {
        this.getPlansByConditionPaging(1)
      },
      deep: true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.task-management-telemetry-plan-display__main_container {
  display: flex;
  flex-direction: column;
  align-items: center;

  /* 标明正过境圈次 */
  .passing-task {
    $borderWidth: 1px;
    $borderColor: orange;
    $animationDuration: 2s;

    td {
      border: none;
      background: #ffb9a9 !important;
      animation: pulse;
      -webkit-animation-duration: $animationDuration;
      animation-duration: $animationDuration;
      -webkit-animation-iteration-count: infinite;
      animation-iteration-count: infinite;
    }
  }

  .telemetry-plan__pagination-container {
    padding-top: 10px;
  }
}
</style>
