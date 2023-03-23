<template>
  <div class="task-management-telemetry-plan-display__main_container">
    <u-table
      ref="telemetryPlanTable"
      class="telemetry-plan-table"
      :border="false"
      :data="table.data"
      :height="getTableHeight"
      show-body-overflow="tooltip"
      fit stripe beautifyTable size="small"
      :row-class-name="markPassingTask"
      :data-changes-scroll-top="false"
      :row-key="getRowKey"
      :key="table.key">
      <u-table-column v-if="isMergeMode" type="selection" width="55"/>
      <u-table-column type="expand">
        <template slot-scope="{row}">
          <TableExpandBlock
            v-if="row.mergeDetail"
            :plans="JSON.parse(row.mergeDetail)"
            :key="row.id"/>
          <TableExpandBlock
            v-else :plans="[row]"
            :key="row.id"/>
        </template>
      </u-table-column>
      <u-table-column align="center" type="index" label="序号" width="55"/>
      <u-table-column align="center" label="圈次类型" width="90">
        <template slot-scope="{row}">
          <el-tag type="warning" v-if="row.mergeDetail">合并圈次</el-tag>
          <el-tag type="warning" v-if="row.uploadFlag">数据上注</el-tag>
          <el-tag v-if="!row.mergeDetail && !row.uploadFlag">普通圈次</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="任务代号" prop="code" width="140"/>
      <u-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="80"/>
      <u-table-column align="center" label="任务圈号" min-width="60">
        <template slot-scope="{row}">
          <span v-if="!row.periodNum" v-text="'-'" style="color: grey"/>
          {{ row.periodNum }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="遥测接收地面站" prop="receiveStation.name" min-width="105"/>
      <u-table-column align="center" label="指令发送地面站" prop="sendStation.name" min-width="105"/>
      <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="135"/>
      <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="135"/>
      <u-table-column align="center" label="实际开始时间" min-width="135">
        <template slot-scope="scope">
          <span v-if="scope.row.actualStartTime">{{ scope.row.actualStartTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="实际结束时间" min-width="135">
        <template slot-scope="scope">
          <span v-if="scope.row.actualEndTime">{{ scope.row.actualEndTime }}</span>
          <span v-else style="color: gray">无</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="值班人员" min-width="95">
        <template slot-scope="scope">
          <el-tooltip
            v-if="scope.row.caretakerUser"
            :content="'手机号:'+scope.row.caretakerUser.mobile"
            placement="bottom">
            <el-tag v-text="scope.row.caretakerUser.nickname"/>
          </el-tooltip>
          <span v-else style="color: gray" v-text="'暂未设定'"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="圈次详情" min-width="120">
        <template slot-scope="{row}">
          <span>
            异常
            <el-badge :value="row.errorLog?Object.keys(JSON.parse(row.errorLog)).length:0"/>
          </span>
          <span>
            日志
            <el-badge type="success" :value="row.dutyLog?1:0"/>
          </span>
        </template>
      </u-table-column>
      <u-table-column
        v-if="auth('manage',$route,satellite)"
        label="任务详情" align="center" min-width="80">
        <template slot-scope="{row}">
          <el-link type="primary" @click="showDetailDialog(row)">查看详情</el-link>
        </template>
      </u-table-column>
      <u-table-column
        v-if="auth('manage',$route,satellite)"
        align="center" label="操作" min-width="95">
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
    <PlanMergeDialog v-if="isMergeMode" ref="planMergeDialog"/>

    <!-- 数据上注指令dialog -->
    <upload-instruction-dialog v-if="satellite"/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import objectUtil from 'utils/objectUtil'
import TableExpandBlock from './TableExpandBlock'
import DetailDialog from './DetailDialog'
import PlanEditDialog from './PlanEditDialog'
import PlanMergeDialog from './PlanMergeDialog'
import UploadInstructionDialog from './UploadInstructionDialog'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'
import heightMinix from 'utils/heightMinix'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin, heightMinix],
  components: {
    TableExpandBlock,
    PlanEditDialog,
    DetailDialog,
    PlanMergeDialog,
    UploadInstructionDialog
  },
  props: {
    defaultPageHeight: {
      type: Number,
      default: () => {
        return 0
      }
    }
  },
  data () {
    return {
      isMergeMode: false,
      table: {
        key: 1,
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
    this.startAutoUpdate()
    /* 注册事件到EventBus */
    this.registerOnEventBus()
  },
  beforeDestroy () {
    /* 关闭测控圈次自动刷新 */
    this.stopAutoUpdate()
    /* 从EventBus销毁事件 */
    this.destroyFromEventBus()
  },
  methods: {
    registerOnEventBus () {
      /* 刷新表格数据 */
      this.$EventBus.$on('refreshTelemetryPlanTable', () => {
        this.getPlansByConditionPaging(this.table.page.current)
      })
      /* 启用圈次合并模式 */
      this.$EventBus.$on('enableMergeMode', () => {
        this.stopAutoUpdate()
        this.isMergeMode = true
        /* 强刷Table，否则Table样式错乱 */
        this.table.key = this.$fun.getUUID()
      })
      /* 点击确认圈次合并，弹出圈次合并框 */
      this.$EventBus.$on('showConfirmMergeDialog', () => {
        let checkboxRecords = this.$refs.telemetryPlanTable.getCheckboxRecords()
        this.$refs.planMergeDialog.showDialog(checkboxRecords)
      })
      /* 确认圈次合并 */
      this.$EventBus.$on('confirmMerge', () => {
        this.isMergeMode = false
        /* 强刷Table，否则Table样式错乱 */
        this.table.key = this.$fun.getUUID()
        /* 立即更新页面数据 */
        this.getPlansByConditionPaging(this.table.page.current)
        this.startAutoUpdate()
      })
    },
    destroyFromEventBus () {
      this.$EventBus.$off('refreshTelemetryPlanTable')
      this.$EventBus.$off('enableMergeMode')
      this.$EventBus.$off('showConfirmMergeDialog')
    },
    async getPlansByConditionPaging (current) {
      this.table.page.current = current
      let promise = await TaskPlanModel.getPlansByConditionPaging(this.satellite.id, this.condition.taskType
        , this.condition.timeRange ? this.condition.timeRange[0] : null
        , this.condition.timeRange ? this.condition.timeRange[1] : null
        , null, null, this.table.page)
      let page = promise.data.info
      this.table.page.total = page.total
      this.$set(this.table, 'data', page.records)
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
    },
    startAutoUpdate () {
      this.stopAutoUpdate()
      this.table.updateIntervalId = setInterval(() => {
        this.getPlansByConditionPaging(this.table.page.current)
      }, 3000)
    },
    stopAutoUpdate () {
      if (this.table.updateIntervalId) {
        clearInterval(this.table.updateIntervalId)
        this.table.updateIntervalId = null
      }
    },
    reinitializeTableData () {
      this.stopAutoUpdate()
      this.getPlansByConditionPaging(1)
      this.startAutoUpdate()
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      condition: state => state.taskManagement.condition
    }),
    getTableHeight () {
      // let routerViewHeight = document.getElementsByClassName('el-main')[0].offsetHeight
      // return routerViewHeight * 0.86 - 40
      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    },
    /**
     * 计算row内容的hash值作为row-key，防止row数据刷新影响row expand
     */
    getRowKey () {
      return function (row) {
        return objectUtil.getHashCode(row)
      }
    }
  },
  watch: {
    'satellite.id': {
      handler (newVal, oldVal) {
        this.reinitializeTableData()
      }
    },
    condition: {
      handler (newVal, oldVal) {
        this.reinitializeTableData()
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

  ::v-deep .telemetry-plan-table {
    height: calc(100% - 38px);
    overflow-y: scroll;

    .cell {
      padding: 0 !important;
    }
  }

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
