<template>
  <div class="imaging-task-main">
    <u-table
      ref="taskTable"
      :border="false"
      :height="getTableHeight"
      beautifyTable
      fit show-body-overflow="tooltip" size="small"
      stripe>
      <u-table-column align="center" label="序号" type="index" width="45"/>
      <u-table-column align="center" label="任务代号" min-width="110" prop="code"/>
      <u-table-column align="center" label="所属卫星" min-width="65" prop="satellite.cnName"/>
      <u-table-column align="center" label="侧摆角" min-width="65" prop="rollAngle">
        <template slot-scope="{row}">
          <span> {{ row.rollAngle ? `${row.rollAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="俯仰" min-width="55" prop="pitchAngle">
        <template slot-scope="{row}">
          <span> {{ row.pitchAngle ? `${row.pitchAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="偏航" min-width="55" prop="headingAngle">
        <template slot-scope="{row}">
          <span> {{ row.headingAngle ? `${row.headingAngle}°` : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="预计开始时间" min-width="120" prop="scheduledStartTime"/>
      <u-table-column align="center" label="预计结束时间" min-width="120" prop="scheduledEndTime"/>
      <u-table-column align="center" label="预计任务时长" min-width="100">
        <template slot-scope="{row}">
          <span> {{ getScheduledDuration(row) }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="实际开始时间" min-width="120">
        <template slot-scope="{row}">
          <span> {{ row.actualStartTime ? row.actualStartTime : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="实际结束时间" min-width="115">
        <template slot-scope="{row}">
          <span> {{ row.actualEndTime ? row.actualEndTime : '-' }} </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="指令模板" min-width="120" prop="templateName"/>
      <u-table-column align="center" label="更新时间" width="120" prop="updateTime"/>
      <u-table-column align="center" label="成像任务描述" min-width="115" prop="description"/>
      <u-table-column
        v-if="permissions.includes(`${menu.id}:manage`)"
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
import ImagingTaskModel from 'api/sat-task/ImagingTaskModel'
import imagingTaskDialog from './imagingTaskDialog'
import heightMinix from 'utils/heightMinix'
import { mapState } from 'vuex'

export default {
  name: 'index',
  mixins: [heightMinix],
  props: {
    defaultPageHeight: {
      type: Number,
      default: () => {
        return 0
      }
    },
    menu: {
      type: Object
    },
    permissions: {
      type: Array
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
  computed: {
    ...mapState({
      satellite: state => state.taskManagement.satellite,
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
  components: {
    imagingTaskDialog
  },
  watch: {
    condition: {
      handler (newVal, oldVal) {
        this.getData()
      },
      deep: true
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
    editTask (row) {
      this.$EventBus.$emit('imagingTaskEditDialog', row)
    }
  }
}
</script>

<style lang="scss" scoped>
.imaging-task-main {
  /deep/ .cell {
    min-width: 35px;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  .pagination-container {
    text-align: center;
    margin-top: 5px;
  }
}
</style>
