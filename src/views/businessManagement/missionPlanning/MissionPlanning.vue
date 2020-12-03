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
              <el-option v-for="item in option.satellites" :key="item.value" :label="item.label" :value="item.value"/>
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
        <pl-table :data="targetTable.data" ref="targetTable" :height="targetTable.height"
                  select-on-indeterminate fit :empty-text="'请选择任务规划条件...'" :border="false">
          <pl-table-column type="selection" width="50"></pl-table-column>
          <pl-table-column align="center" label="序号" type="index" min-width="50"/>
          <pl-table-column align="center" label="任务类型" min-width="90">
            <template slot-scope="scope">
              <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
            </template>
          </pl-table-column>
          <pl-table-column align="center" label="任务目标" min-width="100">
            <template slot-scope="scope">
              <span>{{ scope.row.target }}</span>
            </template>
          </pl-table-column>
          <pl-table-column align="center" label="属性" min-width="80">
            <template>
              <span style="color: gray">无</span>
            </template>
          </pl-table-column>
        </pl-table>
      </el-card>

      <el-card class="mission-planning__analyse-result-table" :shadow="'never'">
        <div slot="header" class="clearfix">
          <span>可见性分析结果</span>
          <el-button style="float: right; padding: 3px 0" type="text" @click="beginAnalysing">开始分析</el-button>
        </div>
        <pl-table :data="resultTable.data" :height="resultTable.height" :border="false" ref="resultTable"
                  :empty-text="'请选择可见性分析目标...'" @selection-change="onResultTableSelectionChange" fit
                  v-loading.body="resultTable.loading" element-loading-text="可见性分析中..."
                  element-loading-spinner="el-icon-loading" element-loading-background="rgba(255, 255, 255, 0.8)">
          <pl-table-column type="selection" width="50"></pl-table-column>
          <pl-table-column align="center" label="序号" type="index" min-width="70"/>
          <pl-table-column align="center" label="任务类型" min-width="90">
            <template slot-scope="scope">
              <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
            </template>
          </pl-table-column>
          <pl-table-column align="center" label="任务目标" min-width="100" prop="targetName" sortable/>
          <pl-table-column align="center" label="开始时间" min-width="150" prop="startTime" sortable/>
          <pl-table-column align="center" label="结束时间" min-width="150" prop="endTime" sortable/>
          <pl-table-column align="center" label="持续时间" min-width="120" prop="duration" sortable/>
          <pl-table-column align="center" label="最高仰角" min-width="100" prop="maxElevation" sortable/>
          <pl-table-column align="center" label="优先级" min-width="80">
            <template>
              <span style="color: gray">无</span>
            </template>
          </pl-table-column>
        </pl-table>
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
      <pl-table :data="planTable.data" :height="planTable.height" fit :border="false">
        <pl-table-column align="center" label="序号" type="index" min-width="60"/>
        <pl-table-column align="center" label="任务类型" min-width="90">
          <template slot-scope="scope">
            <el-tag :color="taskColor[scope.row.taskType]" effect="dark">{{ scope.row.taskType }}</el-tag>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="任务名称" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="数传名称" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="任务目标" min-width="100" prop="targetName" sortable/>
        <pl-table-column align="center" label="开始时间" min-width="150" prop="startTime" sortable/>
        <pl-table-column align="center" label="结束时间" min-width="150" prop="endTime" sortable/>
        <pl-table-column align="center" label="持续时间" min-width="120" prop="duration" sortable/>
        <pl-table-column align="center" label="最高仰角" min-width="100" prop="maxElevation" sortable/>
        <pl-table-column align="center" label="上注圈次" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="任务状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="电源状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="数传状态" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="优先级" min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </pl-table-column>
        <pl-table-column align="center" label="操作" min-width="80">
          <template slot-scope="scope">
            <el-button type="danger" icon="el-icon-close" size="mini" circle
                       @click="cancelPlanSelected(scope.row)"></el-button>
          </template>
        </pl-table-column>
      </pl-table>
    </el-card>
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import StationModel from 'api/StationModel'
import OrekitModel from 'api/OrekitModel'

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
        data: [],
        height: 300
      },
      planTable: {
        data: [],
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
      /* 可见性分析 */
      this.resultTable.loading = true
      let { satelliteId, timeRange, taskTypes } = this.condition
      if (taskTypes.includes('测控任务') || taskTypes.includes('数传任务')) {
        let promise = await OrekitModel.stationVisibilityCheckBatch(satelliteId, targetInfos, timeRange[0], timeRange[1])
        this.resultTable.data = promise.data.info
      }
      this.resultTable.loading = false
    },
    async onResultTableSelectionChange (selection) {
      this.planTable.data = selection
    },
    async getSatelliteOptions () {
      this.option.satellites = []
      let promise = await SatelliteModel.getSatellites()
      let satellites = promise.data.info
      satellites.forEach(item => {
        let option = {
          label: item.cnName,
          value: item.id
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
          disabled: !item.status
        }
        this.option.stations.push(station)
      })
    },
    saveTaskPlans () {
      this.$toastUtil.showMessage('任务规划保存成功！', 'success')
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
    }
  },
  watch: {
    condition: {
      handler (newValue, oldValue) {
        /* 校验condition 若有参数为空 则不执行 */
        if (!this.checkCondition()) {
          this.targetTable.data = []
          return
        }
        this.targetTable.data = []
        if (this.$refs.targetTable) {
          this.$refs.targetTable.toggleAllSelection()
        }
        if (newValue.taskTypes.includes('测控任务') ||
            newValue.taskTypes.includes('数传任务')) {
          this.option.stations.forEach(item => {
            this.condition.taskTypes.forEach(type => {
              this.targetTable.data.push({
                taskType: type,
                target: item.label,
                targetId: item.value
              })
            })
          })
        } else if (newValue.taskTypes.includes('成像任务')) {
          this.$toastUtil.showMessage(' 成像任务规划功能正在研发中...')
        }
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

  &__plan-table {
    margin-top: 10px;
  }
}
</style>
