<template>
  <el-dialog title="圈次选择" :visible.sync="isVisible" width="70%" append-to-body>
    <u-table ref="planTable" :height="getTableHeight"
             :border="false" fit highlight-current-row beautifyTable>
      <u-table-column align="center" type="index" label="序号" width="70"/>
      <u-table-column align="center" label="圈次类型" width="90">
        <template slot-scope="{row}">
          <el-tag type="warning" v-if="row.mergeDetail">合并圈次</el-tag>
          <el-tag type="warning" v-if="row.uploadFlag">数据上注</el-tag>
          <el-tag v-if="!row.mergeDetail && !row.uploadFlag">普通圈次</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="代号" prop="code" min-width="100"/>
      <u-table-column align="center" label="所属卫星" prop="satellite.cnName" width="80"/>
      <u-table-column align="center" label="遥测接收地面站" prop="receiveStation.name" min-width="80"/>
      <u-table-column align="center" label="指令发送地面站" prop="sendStation.name" min-width="80"/>
      <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="105"/>
      <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="105"/>
      <u-table-column align="center" label="值班人员" width="80">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.caretakerUser" :content="'手机号:'+scope.row.caretakerUser.mobile"
                      placement="bottom">
            <el-tag v-text="scope.row.caretakerUser.nickname"/>
          </el-tooltip>
          <span v-else style="color: gray" v-text="'暂未设定'"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="选择" min-width="100">
        <template slot-scope="scope">
          <el-button type="primary" @click="onPlanSelected(scope.row)">选择</el-button>
        </template>
      </u-table-column>
    </u-table>
    <!-- Plan Pagination -->
    <div class="telemetry-plan__pagination-container">
      <el-pagination
        background
        layout="total,prev, pager, next,jumper"
        :page-size="table.page.size"
        :total="table.page.total"
        :current-page.sync="table.page.current"
        @current-change="getPlansByConditionPaging"/>
    </div>
  </el-dialog>
</template>

<script>
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  props: {
    satelliteId: {
      type: Number
    },
    missionType: {
      type: Number
    },
    startTime: {
      type: String
    },
    endTime: {
      type: String
    },
    stationId: {
      type: Number
    },
    targetId: {
      type: Number
    },
    canSelectPassed: {
      type: Boolean,
      default: true
    }
  },
  data () {
    return {
      isVisible: false,
      table: {
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        }
      }
    }
  },
  methods: {
    async getPlansByConditionPaging () {
      let promise = await TaskPlanModel.getPlansByConditionPaging(this.satelliteId, this.missionType
        , this.startTime, this.endTime, this.stationId, this.targetId, this.table.page)
      let page = promise.data.info
      this.table.data = page.records
      this.table.page.total = page.total
      this.table.page.current = page.current
      this.$refs.planTable.reloadData(this.table.data)
    },
    openPlanSelectPage () {
      this.isVisible = true
      this.getPlansByConditionPaging()
    },
    closePlanSelectPage () {
      this.isVisible = false
    },
    onPlanSelected (plan) {
      if (!this.canSelectPassed) {
        if (plan.actualEndTime) {
          this.$toastUtil.showErrorMessage('不可选择已过境测控圈次！')
          return
        }
      }

      this.$emit('onPlanSelected', plan)
      this.closePlanSelectPage()
    }
  },
  computed: {
    getTableHeight () {
      return document.body.offsetHeight * 0.6
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
