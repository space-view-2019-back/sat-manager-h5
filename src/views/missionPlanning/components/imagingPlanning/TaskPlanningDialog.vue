<template>
  <div>
    <el-dialog
      width="60vw"
      title="数传任务选择"
      append-to-body
      :visible.sync="isVisible">
      <el-form :inline="true">
        <el-form-item label="地面站:">
          <el-select
            multiple
            collapse-tags
            clearable
            value-key="id"
            v-model="condition.stations"
            placeholder="请选择待分析地面站">
            <el-option
              v-for="item in option.stations"
              :key="item.id"
              :label="item.name"
              :value="item">
            <span style="float: left">
              {{ item.name }}
            </span>
              <span style="float: right;font-size: 13px">
              {{ item.provider ? item.provider.name : '未知' }}
            </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="规划时间:">
          <el-date-picker
            size="small"
            type="datetimerange"
            v-model="condition.taskTime"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="轨道数据">
          <el-button @click="openOrbitSelectPage">选择轨道</el-button>
        </el-form-item>
      </el-form>

      <u-table
        :row-height="50"
        :height="500"
        size="mini"
        :border="false" fit
        use-virtual beautifyTable
        show-body-overflow="tooltip"
        :data="table.data"
        :row-class-name="markTask"
        :data-changes-scroll-top="false">
        <u-table-column align="center" label="序号" type="index" min-width="45"/>
        <u-table-column align="center" label="任务类型" min-width="70">
          <template slot-scope="{row}">
            <el-tag effect="dark" type="primary">{{ row.taskType }}</el-tag>
          </template>
        </u-table-column>
        <u-table-column align="center" label="运营商" min-width="70">
          <template slot-scope="{row}">
            <el-tag type="success">{{ row.targetProvider.name }}</el-tag>
          </template>
        </u-table-column>
        <u-table-column align="center" label="圈号" prop="periodNum" min-width="70"/>
        <u-table-column align="center" label="地面站名称" prop="targetName" min-width="100"/>
        <u-table-column align="center" label="开始时间" prop="startTime" min-width="135"/>
        <u-table-column align="center" label="结束时间" prop="endTime" min-width="135"/>
        <u-table-column align="center" label="持续时间(min)" width="100">
          <template slot-scope="{row}">
            <p>{{ row.duration.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="最低仰角" min-width="70">
          <template slot-scope="{row}">
            <p>{{ row.minElevation.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="最高仰角" min-width="70">
          <template slot-scope="{row}">
            <p>{{ row.maxElevation.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="操作" min-width="140">
          <template slot-scope="{row}">
            <el-button
              @click="onTaskSelected(row)">
              选择
            </el-button>
          </template>
        </u-table-column>
      </u-table>
    </el-dialog>

    <orbit-select-page/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import OrbitSelectPage from 'components/OrbitSelectPage'
import SatelliteStationModel from 'api/sat-basic/SatelliteStationModel'
import OrekitModel from 'api/sat-orekit/OrekitModel'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  name: 'TaskPlanningDialog',
  components: { OrbitSelectPage },
  data () {
    return {
      isVisible: false,
      associatedTasks: [], // 触发添加数传任务的成像数据
      condition: {
        stations: [],
        taskTime: [],
        orbit: {}
      },
      option: {
        stations: []
      },
      table: {
        data: []
      }
    }
  },
  methods: {
    showDialog (associatedTasks) {
      this.isVisible = true
      this.associatedTasks = associatedTasks
      this.getStationOptions()
      this.table.data = []
      this.condition = {
        stations: [],
        taskTime: [],
        orbit: {}
      }
    },
    /**
     * 获取数传可用地面站
     */
    async getStationOptions () {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, '数传')
      this.option.stations = promise.data.info
    },
    /**
     * 打开轨道选择页面
     */
    openOrbitSelectPage () {
      if (this.condition.taskTime.length !== 2) {
        this.$toastUtil.showErrorMessage('未选择规划时间！')
        return
      }
      let condition = {
        satelliteId: this.satellite.id,
        timeRange: [this.condition.taskTime[0], this.condition.taskTime[1]],
        orbit: this.condition.orbit
      }
      this.$EventBus.$emit('openOrbitSelectPage', condition)
    },
    /**
     * 确认轨道选择
     */
    onOrbitSelected (orbit) {
      this.condition.orbit = orbit
    },
    /**
     * 数传可见性分析
     */
    async analyseStationVisibility () {
      let {
        stations,
        taskTime,
        orbit
      } = this.condition
      let promise = await OrekitModel.analyseStationVisibility(stations,
        taskTime[0], taskTime[1], orbit.data.tleLine1, orbit.data.tleLine2, this.satellite.id)
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(`数传可见性分析异常，原因：${promise.data.msg}`)
        return
      }
      this.table.data = promise.data.info
      this.table.data.forEach(data => {
        data.id = this.$fun.getSnowFlakeId()
      })
    },
    /**
     * 数传任务冲突检测
     */
    async checkConflictBatch (data) {
      /* 设置可见性分析结果前对任务进行冲突检测 */
      let checkConflictPlans = []
      data.forEach(e => {
        let type = (e.taskType === '测控') ? 1 : (e.taskType === '数传' ? 2 : null)
        checkConflictPlans.push({
          key: e.id,
          type: type,
          satelliteId: this.satellite.id,
          stationId: e.targetId,
          startTime: e.startTime,
          endTime: e.endTime
        })
      })
      let promise = await TaskPlanModel.checkConflictBatch(checkConflictPlans)
      return promise.data.info
    },
    /**
     * 任务被选中时触发
     */
    onTaskSelected (row) {
      /* 数传任务的开始时间应晚于成像最晚结束任务时间 */
      let startTime = row.startTime
      const latestImagingTime = this.associatedTasks[this.associatedTasks.length - 1].visibleDetail.endTime
      if (new Date(startTime).getTime() < new Date(latestImagingTime).getTime()) {
        this.$toastUtil.showErrorMessage(`数传任务开始时间应晚于最晚成像任务结束时间"${latestImagingTime}"！`)
        return
      }

      /* 插入数据任务 */
      this.isVisible = false
      this.$toastUtil.showSuccessMessage('数传任务插入成功！')
      let data = {
        key: this.$fun.getSnowFlakeId(),
        type: '数传任务',
        name: `${row.targetProvider.name}_${row.targetName}`,
        visibleDetail: {
          startTime: startTime,
          endTime: row.endTime,
          duration: Math.floor(Number(row.duration) * 60) // convert min to sec
        },
        taskDetail: row,
        associatedTasks: this.associatedTasks
      }

      this.$parent.insertData(data)
    },
    markTask (data) {
      let row = data.row
      if (row.conflictResult?.isConflicting) {
        return 'conflicting-task'
      }
      return ''
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite
    })
  },
  watch: {
    condition: {
      deep: true,
      async handler (newVal, oldVal) {
        let {
          stations,
          taskTime,
          orbit
        } = this.condition
        if (!stations.length || taskTime.length !== 2 || !orbit.data) {
          return
        }
        /* 可见性分析 */
        await this.analyseStationVisibility()

        /* 数传冲突判断 */
        let conflictResultMap = await this.checkConflictBatch(this.table.data)

        /* 冲突结果赋值 */
        this.table.data.forEach(item => {
          item.conflictResult = conflictResultMap[item.id]
        })
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.conflicting-task {
  background: #FFA2A2 !important;
}
</style>
