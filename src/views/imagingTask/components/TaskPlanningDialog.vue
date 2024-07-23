<template>
  <div>
    <el-dialog
      custom-class="task-planning-dialog"
      append-to-body
      :visible.sync="isVisible"
    >
      <template slot="title">
        <div class="title">数传任务选择</div>
      </template>
      <el-form :inline="true">
        <el-form-item label="地面站:">
          <el-select
            class="el-select-dark"
            size="small"
            multiple
            collapse-tags
            clearable
            value-key="id"
            v-model="condition.stations"
            placeholder="请选择待分析地面站"
          >
            <el-option
              v-for="item in option.stations"
              :key="item.id"
              :label="item.name"
              :value="item"
            >
              <span style="float: left">
                {{ item.name }}
              </span>
              <span style="float: right; font-size: 13px">
                {{ item.provider ? item.provider.name : '未知' }}
              </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="规划时间:">
          <el-date-picker
            class="el-date-picker-dark"
            popper-class="time-popover-date-picker-dark"
            size="small"
            type="datetimerange"
            v-model="condition.taskTime"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss"
          ></el-date-picker>
        </el-form-item>
      </el-form>

      <u-table
        :row-height="50"
        size="mini"
        :border="false"
        fit
        use-virtual
        beautifyTable
        show-body-overflow="tooltip"
        :data="table.data"
        :row-class-name="markTask"
        :data-changes-scroll-top="false"
      >
        <u-table-column align="center" label="序号" type="index" min-width="45" />
        <u-table-column align="center" label="任务类型" min-width="70">
          <template slot-scope="{ row }">
            <div class="tag-blue">{{ row.taskType }}</div>
          </template>
        </u-table-column>
        <u-table-column align="center" label="运营商" min-width="70">
          <template slot-scope="{ row }">
            <div class="tag-green">{{ row.targetProvider.name }}</div>
          </template>
        </u-table-column>
        <u-table-column align="center" label="圈号" prop="periodNum" min-width="70" />
        <u-table-column
          align="center"
          label="地面站名称"
          prop="targetName"
          min-width="100"
        />
        <u-table-column
          align="center"
          label="开始时间"
          prop="startTime"
          min-width="135"
        />
        <u-table-column align="center" label="结束时间" prop="endTime" min-width="135" />
        <u-table-column align="center" label="持续时间(min)" width="100">
          <template slot-scope="{ row }">
            <p>{{ row.duration.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="最低仰角" min-width="70">
          <template slot-scope="{ row }">
            <p>{{ row.minElevation.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="最高仰角" min-width="70">
          <template slot-scope="{ row }">
            <p>{{ row.maxElevation.toFixed(2) }}</p>
          </template>
        </u-table-column>
        <u-table-column align="center" label="操作" min-width="140">
          <template slot-scope="{ row }">
            <el-button type="primary" class="circle-button" @click="onTaskSelected(row)"
              >选择</el-button
            >
          </template>
        </u-table-column>
      </u-table>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import SatelliteStationModel from 'api/sat-basic/SatelliteStationModel'
import OrekitModel from 'api/sat-space-dynamics/OrekitModel'
import TaskPlanModel from 'api/sat-basic/TaskPlanModel'

export default {
  name: 'TaskPlanningDialog',
  data() {
    return {
      isVisible: false,
      associatedTasks: [], // 触发添加数传任务的成像数据
      condition: {
        stations: [],
        taskTime: [],
      },
      option: {
        stations: [],
      },
      table: {
        data: [],
      },
    }
  },
  methods: {
    showDialog(associatedTasks) {
      this.isVisible = true
      this.associatedTasks = associatedTasks
      this.getStationOptions()
      this.table.data = []
      this.condition = {
        stations: [],
        taskTime: [],
      }
    },
    /**
     * 获取数传可用地面站
     */
    async getStationOptions() {
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(
        this.satellite.id,
        '数传'
      )
      this.option.stations = promise.data.info
    },
    /**
     * 数传可见性分析
     */
    async analyseStationVisibility() {
      let { stations, taskTime } = this.condition
      let promise = await OrekitModel.analyseStationVisibility(
        this.satellite.id,
        stations,
        taskTime[0],
        taskTime[1]
      )
      if (!promise.data.status) {
        this.$toastUtil.showErrorMessage(`数传可见性分析异常，原因：${promise.data.msg}`)
        return
      }
      this.table.data = promise.data.info
      this.table.data.forEach((data) => {
        data.id = this.$fun.getSnowFlakeId()
      })
    },
    /**
     * 数传任务冲突检测
     */
    async checkConflictBatch(data) {
      /* 设置可见性分析结果前对任务进行冲突检测 */
      let checkConflictPlans = []
      data.forEach((e) => {
        let type = e.taskType === '测控' ? 1 : e.taskType === '数传' ? 2 : null
        checkConflictPlans.push({
          key: e.id,
          type: type,
          satelliteId: this.satellite.id,
          stationId: e.targetId,
          startTime: e.startTime,
          endTime: e.endTime,
        })
      })
      let promise = await TaskPlanModel.checkConflictBatch(checkConflictPlans)
      return promise.data.info
    },
    /**
     * 任务被选中时触发
     */
    onTaskSelected(row) {
      /* 数传任务的开始时间应晚于成像最晚结束任务时间 */
      let startTime = row.startTime
      const latestImagingTimeObj = this.associatedTasks.reduce((latest, current) => {
        return new Date(current.visibleDetail.endTime) >
          new Date(latest.visibleDetail.endTime)
          ? current
          : latest
      }, this.associatedTasks[0])
      const latestImagingTime = latestImagingTimeObj.visibleDetail.endTime
      // const latestImagingTime =
      //   this.associatedTasks[this.associatedTasks.length - 1].visibleDetail.endTime
      if (new Date(startTime).getTime() < new Date(latestImagingTime).getTime()) {
        this.$toastUtil.showErrorMessage(
          `数传任务开始时间${startTime}应晚于最晚成像任务结束时间"${latestImagingTime}"！`
        )
        return
      }

      /* 插入数据任务 */
      this.isVisible = false
      this.$toastUtil.showSuccessMessage('数传任务插入成功！')
      let data = {
        key: this.$fun.getSnowFlakeId(),
        taskType: '数传任务',
        name: `${row.targetProvider.name}_${row.targetName}`,
        visibleDetail: {
          startTime: startTime,
          endTime: row.endTime,
          duration: Math.floor(Number(row.duration) * 60), // convert min to sec
        },
        taskDetail: row,
        associatedTasks: this.associatedTasks,
      }

      this.$parent.insertData(data)
    },
    markTask(data) {
      let row = data.row
      if (row.conflictResult?.isConflicting) {
        return 'conflicting-task'
      }
      return ''
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
  watch: {
    condition: {
      deep: true,
      async handler(newVal, oldVal) {
        let { stations, taskTime } = this.condition
        if (!stations.length || taskTime.length !== 2) {
          return
        }
        /* 可见性分析 */
        await this.analyseStationVisibility()

        /* 数传冲突判断 */
        let conflictResultMap = await this.checkConflictBatch(this.table.data)

        /* 冲突结果赋值 */
        this.table.data.forEach((item) => {
          item.conflictResult = conflictResultMap[item.id]
        })
      },
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.conflicting-task {
  background: #ffa2a2 !important;
}
:deep(.task-planning-dialog) {
  width: max(90%, 1500px) !important;
  margin-top: 10vh !important;
  background: rgba($color: #1c1c1c, $alpha: 0.7);
  backdrop-filter: blur(8px);
  border-radius: 10px;
  padding: 8px;
  .el-dialog__header {
    height: 37px;
    padding: 0;
    .title {
      height: 21px;
      line-height: 21px;
      display: inline-block;
      color: #fff;
      padding: 8px 16px;
      font-size: 14px;
      border-radius: 8px 8px 0px 0px;
      background: rgba($color: #262626, $alpha: 0.7);
    }
  }
  .el-dialog__body {
    padding: 8px;
    background: rgba($color: #262626, $alpha: 0.7);
    .plTableBox {
      height: 70vh !important;
      background: transparent !important;
      .el-table {
        height: 100% !important;
        background: transparent !important;
        .el-table__header-wrapper {
          background: transparent !important;
          border-bottom: 1px solid #203737;
          tr,
          th {
            color: rgba($color: #ffffff, $alpha: 0.85);
            background: transparent !important;
          }
        }
        .el-table__body-wrapper {
          height: calc(100% - 36px);
          overflow: auto;
          tr,
          th {
            color: rgba($color: #ffffff, $alpha: 0.85);
            background: transparent !important;
          }
          td {
            border: none;
          }
          .tag-blue {
            display: inline-block;
            $likeBlue: #28aef3;
            padding: 2px 4px;
            color: $likeBlue;
            line-height: 18px;
            background: rgba($color: $likeBlue, $alpha: 0.12);
            border: 1px solid $likeBlue;
            border-radius: 4px;
          }

          .tag-green {
            display: inline-block;
            $likeGreen: #a9dfd8;
            padding: 2px 4px;
            color: $likeGreen;
            line-height: 18px;
            background: rgba($color: $likeGreen, $alpha: 0.12);
            border: 1px solid $likeGreen;
            border-radius: 4px;
          }
        }
      }
    }
  }
  .el-button {
    padding: 8px 12px;
    background: transparent !important;
    border: none !important;
  }
  .el-button--info {
    color: #909399;
  }
  .el-button--primary {
    color: #6dffe9;
    border: 1px solid #6dffe9;
  }
  .circle-button {
    font-size: 12px;
    color: #fff;
    padding: 4px;
    color: #a9dfd8;
    border: 1px solid #a9dfd8 !important;
    background: rgba($color: #a9dfd8, $alpha: 0.12) !important;
    &.active-button {
      color: #1c1c1c;
      background: #a9dfd8 !important;
    }
  }
}
</style>
