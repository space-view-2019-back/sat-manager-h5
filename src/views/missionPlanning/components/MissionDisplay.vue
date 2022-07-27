<template>
  <div class="mission-planning-mission-display__main-container">
    <div class="title">
      <p>已规划任务列表</p>
    </div>

    <u-table ref="missionTable" :height="getTableHeight"
             row-key="id" use-virtual :big-data-checkbox="true"
             show-body-overflow="tooltip" :border="false" fit stripe
             beautifyTable size="mini" :row-height="50">
      <u-table-column align="center" label="序号" type="index" width="45"/>

      <u-table-column align="center" label="任务类型" min-width="68">
        <template slot-scope="{row}">
          <el-tag effect="dark" type="primary" v-if="row.taskType===1">测控</el-tag>
          <el-tag effect="dark" type="primary" v-if="row.taskType===2">数传</el-tag>
          <el-tag effect="dark" type="primary" v-if="row.taskType===3">成像</el-tag>
        </template>
      </u-table-column>

      <u-table-column align="center" label="运营商" min-width="60">
        <template slot-scope="{row}">
          <el-tag type="success">
            {{ (row.provider && row.provider.name) || '未知' }}
          </el-tag>
        </template>
      </u-table-column>

      <u-table-column
        align="center"
        label="地面站名称"
        min-width="90">
        <template slot-scope="{row}">
          <span v-if="row.taskType===1">
            {{ row.receiveStation && row.receiveStation.name }}
          </span>
          <span v-else-if="row.taskType===2">
            {{ row.station && row.station.name }}
          </span>
        </template>
      </u-table-column>

      <u-table-column
        align="center"
        label="预计开始时间"
        prop="scheduledStartTime"
        min-width="133"/>

      <u-table-column
        align="center"
        label="预计结束时间"
        prop="scheduledEndTime"
        min-width="133"/>

      <u-table-column align="center" label="操作" min-width="91">
        <template>
          <el-button type="text" :disabled="true">取消</el-button>
          <el-button type="text" :disabled="true">详情</el-button>
        </template>
      </u-table-column>
    </u-table>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  components: {},
  data () {
    return {
      missionTable: {
        data: []
      }
    }
  },
  mounted () {
    this.$EventBus.$on('refreshMissionList', () => {
      this.getMissionList()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshMissionList')
  },
  methods: {
    setMissionTableData (data) {
      this.missionTable.data = data
      this.$refs.missionTable.reloadData(data)
    },
    async getMissionList () {
      if (!this.taskTime || this.taskTime.length !== 2) {
        return
      }
      let startTime = new Date(this.taskTime[0])
      let endTime = new Date(this.taskTime[1])
      let searchStartDate = this.$dateUtil.formatByDefault(this.$dateUtil.minusDay(startTime, 7))
      let searchEndDate = this.$dateUtil.formatByDefault(this.$dateUtil.plusDay(endTime, 7))
      let promise = await TaskPlanModel.getPlansByCondition(this.satellite.id, null, searchStartDate, searchEndDate)
      if (!promise.data.status) {
        return
      }
      this.setMissionTableData(promise.data.info)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      taskTime: state => state.missionPlanning.taskTime
    }),
    getTableHeight () {
      let containerDom = document.getElementsByClassName('app__main')[0]
      return containerDom.offsetHeight * 0.863 * 0.449 * 0.90
    }
  },
  watch: {
    async satellite (newVal, oldVal) {
      await this.getMissionList()
    },
    async taskTime (newVal, oldVal) {
      await this.getMissionList()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.mission-planning-mission-display__main-container {
  width: 100%;
  height: 100%;
  margin-top: 5px;
  background-color: white;
  /* 已排任务列表标题 */
  & > .title {
    width: 96%;
    height: 6%;
    padding: 10px;

    > p {
      color: #515a6e;
      font-weight: bold;
      font-size: 13px;
    }
  }
}
</style>
