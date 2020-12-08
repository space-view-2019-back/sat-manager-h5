<template>
  <div class="mission-planning__main-container">
    <el-collapse accordion value="searchForm" class="mission-planning__condition-form-collapse">
      <!-- 折叠搜索栏 -->
      <el-collapse-item name="searchForm">
        <template slot="title">
          任务规划<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true" class="mission-planning__condition-form">
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="condition.satelliteId" placeholder="请选择卫星型号" style="width: 170px;">
              <el-option v-for="item in option.satellites" :key="item.value"
                         :label="item.label" :value="item.value" :disabled="item.disabled"/>
            </el-select>
          </el-form-item>
          <!-- 规划时间 -->
          <el-form-item label="规划时间">
            <el-date-picker v-model="condition.timeRange" type="datetimerange"
                            :picker-options="condition.timePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- 任务类型 -->
          <el-form-item label="任务类型">
            <el-checkbox-group v-model="condition.taskTypes">
              <el-checkbox-button v-for="item in  option.taskTypes" :key="item.label"
                                  :label="item.label" :disabled="item.disabled"/>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- 任务目标和可见性分析结果表 -->
    <div class="mission-planning__target-result-container">
      <el-card class="mission-planning__target-table" :shadow="'never'">
        <div slot="header" class="clearfix">
          <span>规划目标</span>
          <el-button style="float: right; padding: 3px 0" type="text" disabled>新增目标</el-button>
        </div>
        <u-table :data="targetTable.data" ref="targetTable" :height="targetTable.height"
                 select-on-indeterminate fit :empty-text="'请选择任务规划条件...'"
                 beautifyTable :border="false">
          <u-table-column type="selection" width="50"></u-table-column>
          <u-table-column align="center" label="序号" type="index" min-width="50"/>
          <u-table-column align="center" label="任务类型" min-width="90">
            <template slot-scope="scope">
              <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
            </template>
          </u-table-column>
          <u-table-column align="center" label="任务目标" min-width="100">
            <template slot-scope="scope">
              <span>{{ scope.row.target }}</span>
            </template>
          </u-table-column>
          <u-table-column align="center" label="属性" min-width="80">
            <template>
              <span style="color: gray">无</span>
            </template>
          </u-table-column>
        </u-table>
      </el-card>

      <el-card class="mission-planning__analyse-result-table" :shadow="'never'">
        <div slot="header" class="clearfix">
          <span>可见性分析结果</span>
          <el-link v-if="resultTable.tle.data" style="margin-left: 2%;color: blue;"
                   @click="resultTable.tle.dialogVisible=true" :underline="false">
            两行数时间:{{ resultTable.tle.data.tleTime }}
            <i class="el-icon-view el-icon--right"></i>
          </el-link>
          <el-button style="float: right; padding: 3px 0" type="text" @click="beginAnalysing">开始分析</el-button>
        </div>
        <u-table :data="resultTable.data" :height="resultTable.height"
                 :border="false" fit beautifyTable ref="resultTable"
                 :empty-text="'请选择可见性分析目标...'" @selection-change="onResultTableSelectionChange"
                 v-loading.body="resultTable.loading" element-loading-text="可见性分析中..."
                 element-loading-spinner="el-icon-loading" element-loading-background="rgba(255, 255, 255, 0.8)">
          <u-table-column type="selection" width="50"></u-table-column>
          <u-table-column align="center" label="序号" type="index" width-width="70"/>
          <u-table-column align="center" label="任务类型" min-width="90">
            <template slot-scope="scope">
              <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
            </template>
          </u-table-column>
          <u-table-column align="center" label="任务目标" min-width="100" prop="targetName" sortable/>
          <u-table-column align="center" label="开始时间" min-width="150" prop="startTime" sortable/>
          <u-table-column align="center" label="结束时间" min-width="150" prop="endTime" sortable/>
          <u-table-column align="center" label="持续时间" min-width="120" prop="duration" sortable/>
          <u-table-column align="center" label="最高仰角" min-width="100" prop="maxElevation" sortable/>
          <u-table-column align="center" label="优先级" min-width="80">
            <template>
              <span style="color: gray">无</span>
            </template>
          </u-table-column>
        </u-table>
      </el-card>
    </div>

    <!-- 地球展示 -->
    <!--    <CesiumViewer :stations="getStationPoints"></CesiumViewer>-->

    <!-- 任务规划结果 -->
    <el-card class="mission-planning__plan-table" :shadow="'never'">
      <div slot="header" class="clearfix">
        <span>任务规划结果</span>
        <el-button style="float: right; padding: 3px 0" type="text" @click="saveTaskPlans">保存任务规划</el-button>
      </div>
      <u-table :data="planTable.data" :height="planTable.height" fit beautifyTable :border="false">
        <u-table-column align="center" label="序号" type="index" width="60"/>
        <u-table-column align="center" label="任务类型" min-width="90">
          <template slot-scope="scope">
            <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
          </template>
        </u-table-column>
        <u-table-column align="center" label="任务名称" min-width="160">
          <template slot-scope="scope">
            <span v-if="scope.row.taskName">{{ scope.row.taskName }}</span>
            <span v-else style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="任务目标" min-width="100" prop="targetName" sortable/>
        <u-table-column align="center" label="开始时间" min-width="180" prop="startTime">
          <template slot-scope="scope">
            <el-date-picker v-model="scope.row.startTime" type="datetime" value-format="yyyy-MM-dd HH:mm:ss"
                            class="mission-planning__plan-date-picker" @change="onPlanDatePickerChange(scope.row)"
                            :clearable="false"/>
          </template>
        </u-table-column>
        <u-table-column align="center" label="结束时间" min-width="180" prop="endTime">
          <template slot-scope="scope">
            <el-date-picker v-model="scope.row.endTime" type="datetime" value-format="yyyy-MM-dd HH:mm:ss"
                            class="mission-planning__plan-date-picker" @change="onPlanDatePickerChange(scope.row)"
                            :clearable="false"/>
          </template>
        </u-table-column>
        <u-table-column align="center" label="持续时间" min-width="100" prop="duration" sortable/>
        <u-table-column align="center" label="最高仰角" min-width="100" prop="maxElevation" sortable/>
        <u-table-column align="center" label="上注圈次" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="任务状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="电源状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="数传状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="优先级" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center" label="操作" min-width="80">
          <template slot-scope="scope">
            <el-button type="danger" icon="el-icon-close" size="mini" circle
                       @click="cancelPlanSelected(scope.row)"></el-button>
          </template>
        </u-table-column>
      </u-table>
    </el-card>

    <!-- TLE数据Dialog -->
    <el-dialog v-if="resultTable.tle.data" title="TLE数据" :visible.sync="resultTable.tle.dialogVisible" width="30%">
      <p>{{ resultTable.tle.data.name + '(' + resultTable.tle.data.tleTime + ')' }}</p>
      <p>{{ resultTable.tle.data.tleLine1 }}</p>
      <p>{{ resultTable.tle.data.tleLine2 }}</p>

      <span slot="footer" class="dialog-footer">
       <el-button type="primary" @click="resultTable.tle.dialogVisible = false">确 定</el-button>
    </span>
    </el-dialog>
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import StationModel from 'api/StationModel'
import OrekitModel from 'api/OrekitModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import TleModel from 'api/TleModel'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      targetTable: {
        data: [],
        height: 300
      },
      resultTable: {
        loading: false,
        tle: {
          data: null,
          dialogVisible: false
        },
        data: [],
        height: 300
      },
      planTable: {
        data: [],
        satellite: null,
        height: 360
      },
      condition: {
        satelliteId: null,
        timeRange: [],
        taskTypes: [],
        timePickerOptions: {
          shortcuts: [
            this.$fun.generateShortcut('近1天', 'day', -2, true),
            this.$fun.generateShortcut('近3天', 'day', -4, true),
            this.$fun.generateShortcut('近7天', 'day', -8, true),
            this.$fun.generateShortcut('近1月', 'month', -1, true)
          ]
        }
      },
      option: {
        satellites: [],
        stations: [],
        taskTypes: [{
          label: '测控任务'
        }, {
          label: '数传任务'
        }, {
          label: '成像任务',
          disabled: true
        }]
      },
      taskColor: {
        测控任务: '#409EFF',
        数传任务: '#67C23A',
        成像任务: '#E6A23C'
      },
      cesium: {
        stations: []
      }
    }
  },
  created () {
    this.getSatelliteOptions()
    this.getStationOptions()
  },
  methods: {
    async beginAnalysing () {
      this.resultTable.loading = true
      let selection = this.$refs.targetTable.$refs.singleTable.selection
      if (!this.checkCondition()) {
        return
      }
      let targetInfos = selection.map(target => {
        return {
          stationId: target.targetId,
          taskType: target.taskType
        }
      })
      if (!targetInfos.length) {
        return
      }
      let { satelliteId, timeRange, taskTypes } = this.condition
      /* 获取可见性分析所用两行数 */
      let tlePromise = await TleModel.getLatestTleBySatelliteId(satelliteId)
      this.resultTable.tle.data = tlePromise.data.info
      /* 可见性分析 */
      if (taskTypes.includes('测控任务') || taskTypes.includes('数传任务')) {
        let promise = await OrekitModel.stationVisibilityCheckBatch(satelliteId, targetInfos, timeRange[0], timeRange[1])
        this.resultTable.data = promise.data.info
      }
      /* 可见性分析后将当前可见性分析的卫星信息放到planTable中 */
      this.planTable.satellite = this.option.satellites.filter(item => {
        return item.value === satelliteId
      })[0]
      /* 关闭Loading */
      this.resultTable.loading = false
    },
    /**
     * 可见性分析结果选择项变更时触发
     */
    async onResultTableSelectionChange (selection) {
      /* 生成taskName */
      selection.forEach(item => {
        item.taskName = `${this.planTable.satellite.enName}_${this.$dateUtil.format(new Date(item.startTime), 'yyMMddHHmm')}`
      })
      /* push data to planTable */
      this.planTable.data = this.$objectUtil.deepClone(selection)
    },
    async getSatelliteOptions () {
      this.option.satellites = []
      let promise = await SatelliteModel.getSatellites()
      let satellites = promise.data.info
      satellites.forEach(item => {
        let option = {
          label: item.cnName,
          value: item.id,
          disabled: !item.status,
          enName: item.enName
        }
        this.option.satellites.push(option)
      })
    },
    async getStationOptions () {
      /* 查询可用的地面站 */
      let condition = { status: true }
      let promise = await StationModel.listStation(condition)
      let stations = promise.data.info
      this.cesium.stations = stations
      this.option.stations = []
      stations.forEach(item => {
        let station = {
          label: item.name,
          value: item.id,
          functions: item.functions,
          disabled: !item.status
        }
        this.option.stations.push(station)
      })
    },
    async saveTaskPlans () {
      /* 保存测控任务 */
      let telemetryPlansToSave = []
      let telemetryPlans = this.planTable.data.filter(item => item.taskType === '测控任务')
      telemetryPlans.filter(item => {
        let { taskName, targetName, startTime, endTime, maxElevation, duration } = item
        telemetryPlansToSave.push({
          code: taskName,
          station: targetName,
          scheduledStartTime: startTime,
          scheduledEndTime: endTime,
          scheduledDuration: duration,
          maxElevation: maxElevation,
          satelliteId: this.planTable.satellite.value
        })
      })
      let promise = await TelemetryPlanModel.saveBatch(telemetryPlansToSave)
      /* 保存数传任务 */
      /* 保存成像任务 */
      /* 保存结果提示 */
      if (promise.data.status) {
        this.$toastUtil.showMessage('任务规划保存成功！', 'success')
      }
    },
    checkCondition () {
      let { satelliteId, timeRange, taskTypes } = this.condition
      if (!satelliteId) {
        return false
      }
      if (!timeRange || !timeRange.length) {
        return false
      }
      if (new Date(timeRange[1]).getTime() - new Date(timeRange[0]).getTime() < 0) {
        this.$toastUtil.showMessage('规划时间开始时间不能小于结束时间！', 'error')
        return false
      }
      if (!taskTypes || !taskTypes.length) {
        return false
      }
      return true
    },
    cancelPlanSelected (row) {
      this.$refs.resultTable.toggleRowSelection(row, false)
    },
    /**
     * 任务规划结果处的开始结束时间发生了改变
     */
    onPlanDatePickerChange (row) {
      let { startTime, endTime } = row
      /* 重命名任务名称 */
      row.taskName = `${this.planTable.satellite.enName}_${this.$dateUtil.format(new Date(startTime), 'yyMMddHHmm')}`
      /* 重算持续时间(s) */
      row.duration = (new Date(endTime) - new Date(startTime)) / 1000
    }
  },
  watch: {
    condition: {
      handler (newValue, oldValue) {
        let targetTableData = this.targetTable.data = []
        /* 校验condition 若有参数为空 则不执行 */
        if (!this.checkCondition()) {
          return
        }
        /* 默认选择全目标 */
        if (this.$refs.targetTable) {
          this.$nextTick(() => {
            this.$refs.targetTable.toggleAllSelection()
          })
        }
        /* 添加任务目标 */
        let taskType = ['测控', '数传', '成像']
        taskType.forEach(type => {
          if (newValue.taskTypes.includes(`${type}任务`)) {
            this.option.stations.filter(item => item.functions.includes(type)).forEach(item => {
              targetTableData.push({
                taskType: `${type}任务`,
                target: item.label,
                targetId: item.value
              })
            })
          }
        })
      },
      deep: true
    }
  },
  computed: {
    getStationPoints () {
      let stationPointInfos = []
      this.cesium.stations.forEach(item => {
        stationPointInfos.push({
          id: item.id,
          position: {
            lng: item.longitude,
            lat: item.latitude
          },
          name: item.name,
          pointColor: '#FF0000',
          labelColor: 'Yellow',
          labelOffset: item.labelOffset
        })
      })
      return stationPointInfos
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$iconContainerSize: 6px;
$iconSize: 26px;

.mission-planning {
  /* 右下角操作按钮区 */
  &__global-icon {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 55px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 批量添加按钮 */
      .el-icon-global {
        background: url("../../../icons/png/global.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
  }

  /* 右下角操作按钮区 */
  &__save-icon {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 10px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 批量添加按钮 */
      .el-icon-save {
        background: url("../../../icons/png/add.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
  }

  /* collapse上的搜索bar */
  &__condition-form-collapse {
    .el-collapse-item__content {
      padding-bottom: 0 !important;
    }

    .el-date-editor--datetimerange {
      width: 355px !important;
    }

    .el-form-item {
      margin-right: 20px !important;
    }
  }

  /* 搜索表单 */
  &__condition-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  &__target-result-container {
    display: flex;
    justify-content: space-between;

    .mission-planning {
      &__target-table {
        height: 380px;
        width: 40%;
        overflow-y: hidden;
      }

      &__analyse-result-table {
        height: 380px;
        width: 60%;
        overflow-y: hidden;
      }
    }
  }

  /* 任务规划结果表 */
  &__plan-table {
    margin-top: 10px;

    .mission-planning {
      &__plan-date-picker {
        width: 175px !important;

        input {
          padding-right: 0 !important;
        }
      }
    }
  }
}
</style>
