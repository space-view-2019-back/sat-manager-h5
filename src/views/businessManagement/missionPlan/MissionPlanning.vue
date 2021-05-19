<template>
  <div class="mission-planning__main-container">
    <el-collapse accordion
                 value="searchForm"
                 class="mission-planning__condition-form-collapse">
      <!-- 折叠搜索栏 -->
      <el-collapse-item name="searchForm">
        <template slot="title">
          任务规划<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true"
                 class="mission-planning__condition-form">
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="condition.satelliteId"
                       placeholder="请选择卫星型号"
                       style="width: 170px;">
              <el-option v-for="item in option.satellites"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         :disabled="item.disabled" />
            </el-select>
          </el-form-item>
          <!-- 规划时间 -->
          <el-form-item label="规划时间">
            <el-date-picker v-model="condition.timeRange"
                            type="datetimerange"
                            :picker-options="condition.timePickerOptions"
                            range-separator="至"
                            start-placeholder="开始时间"
                            end-placeholder="结束时间"
                            value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- 任务类型 -->
          <el-form-item label="任务类型">
            <el-checkbox-group v-model="condition.taskTypes">
              <el-checkbox-button v-for="item in  option.taskTypes"
                                  :key="item.label"
                                  :label="item.label"
                                  :disabled="item.disabled" />
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- 任务目标和可见性分析结果表 -->
    <div class="mission-planning__target-result-container">
      <el-card class="mission-planning__target-table"
               :shadow="'never'">
        <div slot="header"
             class="clearfix">
          <span>规划目标</span>
          <el-button style="float: right; padding: 3px 0"
                     type="text"
                     disabled>新增目标</el-button>
        </div>
        <u-table :data="targetTable.data"
                 ref="targetTable"
                 :height="targetTable.height"
                 select-on-indeterminate
                 fit
                 :empty-text="'请选择任务规划条件...'"
                 beautifyTable
                 :border="false">
          <u-table-column type="selection"
                          width="50"></u-table-column>
          <u-table-column align="center"
                          label="序号"
                          type="index"
                          min-width="50" />
          <u-table-column align="center"
                          label="任务类型"
                          min-width="90">
            <template slot-scope="{row}">
              <el-tag :color="taskColor[row.taskType]"
                      effect="dark">{{ row.taskType }}</el-tag>
            </template>
          </u-table-column>
          <u-table-column align="center"
                          label="任务目标"
                          min-width="100">
            <template slot-scope="{row}">
              <span>{{ row.target }}</span>
            </template>
          </u-table-column>
          <u-table-column align="center"
                          label="最低仰角"
                          min-width="60">
            <template slot-scope="{row}">
              {{ parseFloat(row.minElevation).toFixed(2) }}
            </template>
          </u-table-column>
          <u-table-column align="center"
                          label="属性"
                          min-width="80">
            <template>
              <span style="color: gray">无</span>
            </template>
          </u-table-column>
        </u-table>
      </el-card>

      <el-card class="mission-planning__analyse-result-table"
               :shadow="'never'">
        <div slot="header"
             class="clearfix">
          <span>可见性分析结果</span>
          <el-link v-if="resultTable.tle.data"
                   style="margin-left: 2%;color: blue;"
                   @click="resultTable.tle.visible=true"
                   :underline="false">
            两行数时间:{{ resultTable.tle.data.tleTime }}
            <i class="el-icon-view el-icon--right"></i>
          </el-link>
          <el-button style="float: right; padding: 3px 0"
                     type="text"
                     @click="beginAnalysing">开始分析</el-button>
        </div>
        <u-table :data="resultTable.data"
                 :height="resultTable.height"
                 :border="false"
                 fit
                 beautifyTable
                 ref="resultTable"
                 :empty-text="'请选择可见性分析目标...'"
                 @select="onResultTableSelect"
                 v-loading.body="resultTable.loading"
                 element-loading-text="可见性分析中..."
                 element-loading-spinner="el-icon-loading"
                 element-loading-background="rgba(255, 255, 255, 0.8)">
          <u-table-column type="selection"
                          width="50"></u-table-column>
          <u-table-column align="center"
                          label="序号"
                          type="index"
                          width-width="70" />
          <u-table-column align="center"
                          label="任务类型"
                          min-width="90">
            <template slot-scope="{row}">
              <el-tag :color="taskColor[row.taskType]"
                      effect="dark">{{ row.taskType }}</el-tag>
            </template>
          </u-table-column>
          <u-table-column align="center"
                          label="任务目标"
                          min-width="100"
                          prop="targetName"
                          sortable />
          <u-table-column align="center"
                          label="开始时间"
                          min-width="150"
                          prop="startTime"
                          sortable />
          <u-table-column align="center"
                          label="结束时间"
                          min-width="150"
                          prop="endTime"
                          sortable />
          <u-table-column align="center"
                          label="持续时间"
                          min-width="120"
                          prop="duration"
                          sortable />
          <u-table-column align="center"
                          label="最低仰角"
                          min-width="100"
                          prop="minElevation"
                          sortable>
            <template slot-scope="{row}">
              {{ parseFloat(row.minElevation).toFixed(2) }}
            </template>
          </u-table-column>
          <u-table-column align="center"
                          label="最高仰角"
                          min-width="100"
                          prop="maxElevation"
                          sortable />
          <u-table-column align="center"
                          label="优先级"
                          min-width="80">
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
    <el-card class="mission-planning__plan-table"
             :shadow="'never'">
      <div slot="header"
           class="clearfix">
        <span>任务规划结果</span>
        <el-button v-if="permissions.includes(`${menu.id}:manage`)"
                   style="float: right; padding: 3px 0"
                   type="text"
                   @click="saveTaskPlans">保存任务规划
        </el-button>
      </div>
      <u-table :data="planTable.data"
               :height="planTable.height"
               fit
               beautifyTable
               :border="false"
               :row-class-name="paintConflictPlan">
        <el-table-column type="expand">
          <template slot-scope="{row}">
            <el-form label-position="top"
                     label-width="80px">
              <el-form-item label="数传任务设置"
                            v-if="row.taskType==='数传任务'"
                            required>
                <el-form label-position="left"
                         inline>
                  <el-form-item label="数传模式">
                    <el-select v-model="row.taskMode"
                               placeholder="请选择">
                      <el-option v-for="item in option.dataTransmissionType"
                                 :key="item.value"
                                 :label="item"
                                 :value="item"></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="数传频率">
                    <el-select v-model="row.transmissionRate"
                               placeholder="请选择">
                      <el-option :key="25"
                                 :label="'25Mbps'"
                                 :value="25"></el-option>
                    </el-select>
                  </el-form-item>
                </el-form>
              </el-form-item>
              <el-form-item label="测控任务设置"
                            v-if="row.taskType==='测控任务'"
                            required>
                <div style="text-align: center;color: gray;padding: 10px 50px">测控任务无设置项</div>
              </el-form-item>
              <el-form-item label="冲突测控任务"
                            v-if="row.intersectionPlans"
                            required>
                <TelemetryPlanDisplay :data="row.intersectionPlans" />
              </el-form-item>
              <el-form-item label="冲突数传任务"
                            v-if="row.intersectionTasks"
                            required>
                <DataTransmissionTaskDisplay :data="row.intersectionTasks" />
              </el-form-item>
            </el-form>
          </template>
        </el-table-column>
        <u-table-column align="center"
                        label="序号"
                        type="index"
                        width="60" />
        <u-table-column align="center"
                        label="类型"
                        min-width="90">
          <template slot-scope="{row}">
            <el-tag :color="taskColor[row.taskType]"
                    effect="dark">{{ row.taskType }}</el-tag>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="名称"
                        min-width="220">
          <template slot-scope="{row}">
            <span v-if="row.taskName">{{ row.taskName }}</span>
            <span v-else
                  style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="目标"
                        min-width="80"
                        prop="targetName"
                        sortable />
        <u-table-column align="center"
                        label="开始时间"
                        min-width="185"
                        prop="startTime">
          <template slot-scope="{row}">
            <el-date-picker v-model="row.startTime"
                            type="datetime"
                            value-format="yyyy-MM-dd HH:mm:ss"
                            class="mission-planning__plan-date-picker"
                            @change="onPlanDatePickerChange(row)"
                            :clearable="false" />
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="结束时间"
                        min-width="185"
                        prop="endTime">
          <template slot-scope="{row}">
            <el-date-picker v-model="row.endTime"
                            type="datetime"
                            value-format="yyyy-MM-dd HH:mm:ss"
                            class="mission-planning__plan-date-picker"
                            @change="onPlanDatePickerChange(row)"
                            :clearable="false" />
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="持续时间"
                        min-width="100"
                        prop="duration"
                        sortable />
        <u-table-column align="center"
                        label="最高仰角"
                        min-width="100"
                        sortable>
          <template slot-scope="{row}">
            {{ parseFloat(row.minElevation).toFixed(2) }}
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="最高仰角"
                        min-width="100"
                        prop="maxElevation"
                        sortable />
        <u-table-column align="center"
                        label="电源状态"
                        min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="上注圈次"
                        width="150">
          <template slot-scope="{row}">
            <span v-if="row.taskType==='测控任务'"
                  style="color: gray">无需选择</span>
            <el-button v-else
                       type="text"
                       @click="onSelectPlanBegin(row)">
              {{ (row.plan && row.plan.code) || '圈次选择' }}
            </el-button>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="优先级"
                        width="70">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="任务状态"
                        min-width="80">
          <template>
            <span style="color: gray">无</span>
          </template>
        </u-table-column>
        <u-table-column align="center"
                        label="操作"
                        min-width="80">
          <template slot-scope="{row}">
            <el-button type="danger"
                       icon="el-icon-close"
                       size="mini"
                       circle
                       @click="cancelPlanSelected(row)" />
          </template>
        </u-table-column>
      </u-table>
    </el-card>

    <!-- TLE数据Dialog -->
    <TleDialog :tle-data.sync="resultTable.tle" />

    <!-- 遥测圈次选择 -->
    <PlanSelectDialog :data="planSelectDialog" />
  </div>
</template>

<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'
import StationModel from 'api/StationModel'
import OrekitModel from 'api/OrekitModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import TleDialog from './components/TleDialog'
import PlanSelectDialog from './components/PlanSelectDialog'
import MissionModel from 'api/MissionModel'
import DataTransmissionTaskModel from 'api/DataTransmissionTaskModel'
import TelemetryPlanDisplay from './components/TelemetryPlanDisplay'
import DataTransmissionTaskDisplay from './components/DataTransmissionTaskDisplay'

export default {
  components: {
    TelemetryPlanDisplay,
    DataTransmissionTaskDisplay,
    TleDialog,
    PlanSelectDialog
  },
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
          satelliteId: null,
          visible: false
        },
        data: [],
        height: 300
      },
      planTable: {
        isOperating: false, // 是否已经点击保存任务规划按钮
        data: [],
        satellite: null,
        height: 360
      },
      planSelectDialog: {
        plan: null, // Dialog对应的任务规划结果项
        visible: false,
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        }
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
        }],
        dataTransmissionType: ['顺序回放', '视频回放']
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
        this.$toastUtil.showMessage('请填写完整任务规划条件！', 'error')
        this.resultTable.loading = false
        return
      }
      let targetInfos = selection.map(target => {
        return {
          stationId: target.targetId,
          taskType: target.taskType
        }
      })
      if (!targetInfos.length) {
        this.$toastUtil.showMessage('请选择任务规划目标！', 'error')
        this.resultTable.loading = false
        return
      }
      let { satelliteId, timeRange, taskTypes } = this.condition
      /* 获取可见性分析所用两行数 */
      this.resultTable.tle.satelliteId = satelliteId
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
    async onResultTableSelect (selection, row) {
      /* 判断是新增还是删除 */
      let index = selection.findIndex(item => item.id === row.id)

      if (index === -1) { // 删除选项触发
        let findIndex = this.planTable.data.findIndex(item => item.id === row.id)
        this.planTable.data.splice(findIndex, 1)
        return
      }

      /* 新选任务 */
      let satelliteEnName = this.planTable.satellite.enName
      let formattedTime = this.$dateUtil.format(new Date(row.startTime), 'yyMMddHHmm')
      row.id = this.$fun.getUUID() // 生成一个唯一ID方便后续根据任务规划结果找到可见性分析结果
      switch (row.taskType) {
        case '测控任务':
          row.taskName = `${satelliteEnName}_${formattedTime}`
          break
        case '数传任务':
          row.taskName = `${satelliteEnName}_${formattedTime}_${row.targetName}`
          row.taskMode = '顺序回放'
          row.transmissionRate = 25
          break
        default:
      }
      let missions = []
      missions.push(row)
      // 判断任务冲突
      let promise = await MissionModel.checkConflict(missions, this.planTable.satellite)
      // 将数据加入任务规划结果中
      this.planTable.data = this.planTable.data.concat(promise.data.info)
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
          minElevation: item.minElevation,
          functions: item.functions,
          disabled: !item.status,
          stationDetails: item.stationDetails
        }
        this.option.stations.push(station)
      })
    },
    async saveTaskPlans () {
      if (this.$arrayUtil.isEmpty(this.planTable.data)) {
        this.$toastUtil.showMessage('请选择可见性分析结果！', 'error')
        return
      }
      if (this.planTable.isOperating) {
        this.$toastUtil.showMessage('请勿重复保存任务规划！', 'error')
      }
      this.planTable.isOperating = true
      /* 保存任务时，再对任务进行一次任务冲突判断 */
      let promise = await MissionModel.checkConflict(this.planTable.data, this.planTable.satellite)
      this.planTable.data = promise.data.info
      /* 数据分类 */
      let telemetryPlansToSave = []
      let dataTransmissionTasksToSave = []
      // let imagingTasksToSave = []
      for (let i = 0, len = this.planTable.data.length; i < len; i++) {
        let item = this.planTable.data[i]
        if (item.intersectionPlans || item.intersectionTasks) {
          this.$toastUtil.showMessage(`名称为${item.taskName}的任务，存在冲突任务`, 'error')
          this.planTable.isOperating = false
          return
        }
        switch (item.taskType) {
          case '测控任务': {
            let { taskName, targetName, startTime, endTime, maxElevation, minElevation, duration } = item
            telemetryPlansToSave.push({
              code: taskName,
              station: targetName,
              scheduledStartTime: startTime,
              scheduledEndTime: endTime,
              scheduledDuration: duration,
              maxElevation: maxElevation,
              minElevation: minElevation,
              satelliteId: this.planTable.satellite.value
            })
          }
            break
          case '数传任务': {
            let { taskName, targetName, startTime, endTime, duration, plan, taskMode, transmissionRate } = item
            if (!plan) {
              this.$toastUtil.showMessage(`名称为${taskName}的数传任务，未选择上注圈次`, 'error')
              this.planTable.isOperating = false
              return
            }
            dataTransmissionTasksToSave.push({
              code: taskName,
              targetStationName: targetName,
              startTime: startTime,
              endTime: endTime,
              duration: duration,
              scheduledPlanId: plan.id,
              modeDescription: taskMode,
              transmissionRate: transmissionRate,
              satelliteId: this.planTable.satellite.value
            })
          }
            break
          case '成像任务':
            break
          default:
          // do nothing
        }
      }
      /* 保存任务 */
      if (this.$arrayUtil.isNotEmpty(telemetryPlansToSave)) {
        await TelemetryPlanModel.saveBatch(telemetryPlansToSave)
      }
      if (this.$arrayUtil.isNotEmpty(dataTransmissionTasksToSave)) {
        await DataTransmissionTaskModel.saveBatch(dataTransmissionTasksToSave)
      }
      this.planTable.data = [] // 任务规划保存成功后清除已选择任务规划
      this.$refs.resultTable.clearSelection() // 取消勾选已勾选可见性分析结果
      this.$toastUtil.showMessage('任务规划保存成功！', 'success')
      this.planTable.isOperating = false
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
      /* 取消可见性分析结果框中的选中 */
      let temp = this.resultTable.data.find(item => {
        return item.id === row.id
      })
      this.$refs.resultTable.toggleRowSelection([{
        row: temp,
        selected: false
      }])
      /* 从任务规划结果中删除此项 */
      let index = this.planTable.data.findIndex(item => item.id === row.id)
      this.planTable.data.splice(index, 1)
    },
    /**
     * 任务规划结果处的开始结束时间发生了改变
     */
    onPlanDatePickerChange (row) {
      let { startTime, endTime } = row
      let startTimeDate = new Date(startTime)
      let endTimeDate = new Date(endTime)
      if (endTimeDate.getTime() < startTimeDate.getTime()) {
        this.$toastUtil.showMessage('结束时间不能早于开始时间!', 'error')
        row.endTime = this.$objectUtil.deepClone(startTimeDate)
        return
      }
      /* 重命名任务名称 */
      row.taskName = `${this.planTable.satellite.enName}_${this.$dateUtil.format(startTimeDate, 'yyMMddHHmm')}`
      /* 重算持续时间(min) */
      row.duration = ((new Date(endTime) - new Date(startTime)) / 1000 / 60).toFixed(2)
    },
    /**
     * 点击任务规划结果中的圈次选择按钮
     */
    onSelectPlanBegin (row) {
      this.planSelectDialog.plan = row
      this.planSelectDialog.visible = true
    },
    /**
     * 圈次选择dialog打开时触发
     */
    async onPlanSelectDialogOpen () {
      let search = {
        passType: 2, // 仅查询已过境圈次
        satelliteId: this.resultTable.tle.satelliteId,
        timeType: 2, // 根据圈次计划结束时间筛选,
        timeRange: [this.$dateUtil.format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        this.planSelectDialog.plan.startTime]
      }
      let promise = await TelemetryPlanModel.getTelemetryPlansPaging(search, this.planSelectDialog.page)
      let response = promise.data
      this.planSelectDialog.data = response.info.records
      this.planSelectDialog.page.total = response.info.total
    },
    onPlanSelectDialogClose () {
      this.planSelectDialog.visible = false
      this.planSelectDialog.page.current = 1
    },
    /**
     * 确认上注圈次选择时触发
     */
    onSelectPlanConfirm (plan) {
      /* 隐藏上注圈次选择框，并初始化当前页数 */
      this.planSelectDialog.visible = false
      this.planSelectDialog.page.current = 1
      /* 将选择的圈次上注信息返回到对应任务规划结果中 */
      let index = this.planTable.data.findIndex(item => item.taskName === this.planSelectDialog.plan.taskName)
      this.$set(this.planTable.data[index], 'plan', plan)
      /* 弹出圈次设定成功Msg */
      this.$toastUtil.showMessage('上注圈次设定成功！', 'success')
    },
    paintConflictPlan ({ row, rowIndex }) {
      if (row.intersectionPlans || row.intersectionTasks) {
        return 'mission-planning__conflict-plan'
      }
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
              let detail = item.stationDetails.find(detail => detail.function === type)
              targetTableData.push({
                taskType: `${type}任务`,
                target: item.label,
                targetId: item.value,
                minElevation: detail.minElevation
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
        background: url("../../../icons/png/save.png") center no-repeat;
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
        height: 38vh;
        width: 35%;
        overflow-y: hidden;
      }

      &__analyse-result-table {
        height: 38vh;
        width: 65%;
        overflow-y: hidden;

        /* 隐藏可见性分析结果中的全选checkbox，方便星/站冲突校验 */
        .el-table__header {
          .el-table-column--selection > .cell {
            display: none;
          }
        }
      }
    }
  }

  /* 任务规划结果表 */
  &__plan-table {
    height: 43vh;

    .mission-planning {
      &__plan-date-picker {
        width: 175px !important;

        input {
          padding-right: 0 !important;
        }
      }
    }

    .el-table__expanded-cell {
      padding: 0 !important;

      .el-form-item {
        padding: 0 !important;
        margin-bottom: 0;
      }

      .el-form-item__label {
        padding: 0 !important;
      }
    }
  }

  &__pagination-container {
    display: flex;
    margin-top: 20px;
    justify-content: center;
  }

  &__conflict-plan {
    td:nth-of-type(1) i {
      animation: heartBeat;
      -webkit-animation-duration: 2s;
      animation-duration: 2s;
      -webkit-animation-iteration-count: infinite;
      animation-iteration-count: infinite;
      font-weight: bold;
      font-size: 14px;
      color: red !important;
    }

    /* 站点目标标红 */
    td:nth-of-type(5) div {
      animation: heartBeat;
      -webkit-animation-duration: 2s;
      animation-duration: 2s;
      font-weight: bold;
      font-size: 15px;
      //-webkit-animation-iteration-count: infinite;
      //animation-iteration-count: infinite;
      color: red;
    }
  }
}
</style>
