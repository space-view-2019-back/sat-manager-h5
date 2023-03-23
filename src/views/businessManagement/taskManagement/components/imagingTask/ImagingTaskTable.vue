<template>
  <div class="main-container">
    <u-table
      class="task-table"
      ref="taskTable"
      :border="false"
      :height="getTableHeight"
      beautifyTable
      fit show-body-overflow="tooltip" size="small"
      stripe>
      <u-table-column align="center" label="序号" type="index" width="45"/>
      <u-table-column align="center" label="任务代号" min-width="110" prop="code"/>
      <u-table-column align="center" label="所属卫星" min-width="105" prop="satellite.cnName"/>
      <u-table-column align="center" label="任务圈号" min-width="60">
        <template slot-scope="{row}">
          <span v-if="!row.periodNum" v-text="'-'" style="color: grey"/>
          {{ row.periodNum }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="侧摆角" min-width="65" prop="rollAngle">
        <template slot-scope="{row}">
          <span> {{ row.rollAngle ? `${row.rollAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="俯仰角" min-width="65" prop="pitchAngle">
        <template slot-scope="{row}">
          <span> {{ row.pitchAngle ? `${row.pitchAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="偏航角" min-width="65" prop="headingAngle">
        <template slot-scope="{row}">
          <span> {{ row.headingAngle ? `${row.headingAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="计划开始时间" min-width="120" prop="scheduledStartTime"/>
      <u-table-column align="center" label="计划结束时间" min-width="120" prop="scheduledEndTime"/>
      <u-table-column align="center" label="计划时长" min-width="80">
        <template slot-scope="{row}">
          <span> {{ getScheduledDuration(row) }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="指令模板" min-width="130" prop="templateName"/>
      <u-table-column align="center" label="更新时间" min-width="120" prop="updateTime"/>
      <u-table-column align="center" label="成像任务描述" min-width="260" prop="description"/>
      <u-table-column
        v-if="auth('manage',$route,satellite)"
        label="任务详情" align="center" min-width="80">
        <template slot-scope="{row}">
          <el-link type="primary" @click="showDetailDialog(row)">查看详情</el-link>
        </template>
      </u-table-column>
      <u-table-column
        v-if="auth('manage',$route,satellite)"
        align="center"
        label="操作"
        min-width="90">
        <template slot-scope="{row}">
          <el-button type="primary" @click="editTask(row)">
            管理
          </el-button>
        </template>
      </u-table-column>
    </u-table>

    <DetailDialog ref="detailDialog"/>

    <div class="pagination-container">
      <el-pagination
        :current-page.sync="page.current"
        :page-size="page.size"
        :total="total"
        background
        layout="total,prev, pager, next,jumper"
        @current-change="current"/>
    </div>
    <imagingTaskDialog @getPageData="getData"/>
  </div>
</template>

<script>
import ImagingTaskModel from 'api/sat-basic/ImagingTaskModel'
import imagingTaskDialog from './imagingTaskDialog'
import DetailDialog from './DetailDialog'
import authMixin from '@/mixins/authMixin'
import heightMinix from 'utils/heightMinix'
import { mapState } from 'vuex'

export default {
  name: 'index',
  mixins: [authMixin, heightMinix],
  components: {
    imagingTaskDialog,
    DetailDialog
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
      page: {
        size: 50,
        current: 1
      },
      total: 0
    }
  },
  mounted () {
    this.getData()
  },
  methods: {
    // 获取数据
    async getData () {
      const { id: satelliteId } = this.satellite
      let scheduledStartTime = null
      let scheduledEndTime = null
      const { timeRange = [] } = this.condition
      if (timeRange && timeRange.length > 0) {
        scheduledStartTime = timeRange[0]
        scheduledEndTime = timeRange[1]
      }
      const query = {
        imagingTask: {
          satelliteId,
          scheduledStartTime,
          scheduledEndTime
        },
        page: this.page
      }
      const res = await ImagingTaskModel.listPaging(query)
      const {
        data: {
          info: {
            records,
            total
          }
        }
      } = res
      this.total = total
      this.$refs.taskTable?.reloadData(records)
    },
    current (e) {
      this.page.current = e
      this.getData()
    },
    showDetailDialog (plan) {
      this.$refs.detailDialog.showDialog(plan)
    },
    editTask (row) {
      this.$EventBus.$emit('imagingTaskEditDialog', row)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      condition: state => state.taskManagement.condition
    }),
    getTableHeight () {
      return this.innerHeight - this.defaultPageHeight
    },
    getScheduledDuration () {
      return (row) => {
        if (!row.scheduledStartTime || !row.scheduledEndTime) {
          return '-'
        }
        return `${this.$dateUtil.duration(row.scheduledStartTime, row.scheduledEndTime)}秒`
      }
    }
  },
  watch: {
    condition: {
      handler (newVal, oldVal) {
        this.getData()
      },
      deep: true
    }
  }
}
</script>

<style lang="scss" scoped>
.main-container {
  ::v-deep .task-table {
    .cell {
      padding: 0 !important;
    }
  }

  .pagination-container {
    text-align: center;
    margin-top: 5px;
  }
}
</style>
