<template>
  <div>
    <el-collapse v-model="collapseActive" class="telemetry-plan__collapse-main" @change="calcTableHeight">
      <el-collapse-item name="1">
        <template slot="title">
          <p class="telemetry-plan__collapse-title">未过境圈次</p>
          <div class="telemetry-plan__search-bar" v-show="search.unexpired.isShow">
            <div @click.stop="">
              <span>卫星型号</span>
              <el-select v-model="search.unexpired.satelliteId" placeholder="请选择卫星型号"
                         clearable @change="listPlanByCondition(false)">
                <el-option v-for="item in satelliteOptions" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </div>
            <!-- 选择时间类型 并搜索 @click.stop=""此空方法用于阻止事件冒泡而触发el-collapse折叠事件 -->
            <div @click.stop="" @keyup.stop="">
              <span>时间类型</span>
              <el-select v-model="search.unexpired.timeType" placeholder="时间类型" style="width: 110px">
                <el-option :key="1" label="开始时间" :value="1"/>
                <el-option :key="2" label="结束时间" :value="2"/>
                <el-option :key="3" label="更新时间" :value="3"/>
              </el-select>
              <el-date-picker v-model="search.unexpired.timeRange" type="datetimerange"
                              :picker-options="search.unexpired.timePickerOptions"
                              range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                              class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss"
                              @change="listPlanByCondition(false)">
              </el-date-picker>
            </div>
            <div style="white-space: nowrap" @click.stop="" @keyup.stop="">
              <span>站点名称</span>
              <el-input v-model="search.unexpired.station" placeholder="请输入站点名称"
                        @input="debounceListPlanByCondition(false)"></el-input>
            </div>
          </div>
        </template>
        <!-- 全部圈次信息显示 -->
        <pl-table :data="table.unexpiredData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
                  border fit highlight-current-row stripe class="telemetry-plan__table" :height="table.unexpiredHeight">
          <pl-table-column align="center" label="序号" type="index" width="70"/>
          <pl-table-column align="center" label="站点" prop="station" min-width="130"/>
          <pl-table-column align="center" label="开始时间" prop="startTime" min-width="160" sortable/>
          <pl-table-column align="center" label="结束时间" prop="endTime" min-width="160" sortable/>
          <pl-table-column align="center" label="时长(min)" prop="duration" min-width="160" sortable/>
          <pl-table-column align="center" label="最高仰角(°)" prop="angle" min-width="160" sortable/>
          <pl-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="160"/>
          <pl-table-column align="center" label="更新时间" prop="updateTime" min-width="160" sortable/>
          <pl-table-column align="center" label="管理" width="180">
            <template slot-scope="scope">
              <el-button type="primary" @click="showUpdate(scope.row.id)">修改</el-button>
              <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                             title="是否确定删除该圈次？" @onConfirm="removePlan(scope.row.id)">
                <el-button type="danger" slot="reference" style="margin-left: 8px">删除</el-button>
              </el-popconfirm>
            </template>
          </pl-table-column>
        </pl-table>
      </el-collapse-item>
      <el-collapse-item name="2">
        <template slot="title">
          <p class="telemetry-plan__collapse-title">已过境圈次</p>
          <div class="telemetry-plan__search-bar" v-show="search.expired.isShow">
            <div @click.stop="">
              <span>卫星型号</span>
              <el-select v-model="search.expired.satelliteId" placeholder="请选择卫星型号"
                         clearable @change="listPlanByCondition(true)">
                <el-option v-for="item in satelliteOptions" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </div>
            <!-- 选择时间类型 并搜索 @click.stop=""此空方法用于阻止事件冒泡而触发el-collapse折叠事件 -->
            <div @click.stop="" @keyup.stop="">
              <span>时间类型</span>
              <el-select v-model="search.expired.timeType" placeholder="时间类型" style="width: 110px">
                <el-option :key="1" label="开始时间" :value="1"/>
                <el-option :key="2" label="结束时间" :value="2"/>
                <el-option :key="3" label="更新时间" :value="3"/>
              </el-select>
              <el-date-picker v-model="search.expired.timeRange" type="datetimerange"
                              :picker-options="search.expired.timePickerOptions"
                              range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                              class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss"
                              @change="listPlanByCondition(true)">
              </el-date-picker>
            </div>
            <div style="white-space: nowrap" @click.stop="" @keyup.stop="">
              <span>站点名称</span>
              <el-input v-model="search.expired.station" placeholder="请输入站点名称"
                        @input="debounceListPlanByCondition(true)"></el-input>
            </div>
          </div>
        </template>

        <!-- 全部圈次信息显示 -->
        <pl-table :data="table.expiredData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
                  border fit highlight-current-row stripe class="telemetry-plan__table" :height="table.expiredHeight">
          <pl-table-column align="center" label="序号" type="index" width="70"/>
          <pl-table-column align="center" label="站点" prop="station" min-width="130"/>
          <pl-table-column align="center" label="开始时间" prop="startTime" min-width="160" sortable/>
          <pl-table-column align="center" label="结束时间" prop="endTime" min-width="160" sortable/>
          <pl-table-column align="center" label="时长(min)" prop="duration" min-width="160" sortable/>
          <pl-table-column align="center" label="最高仰角(°)" prop="angle" min-width="160" sortable/>
          <pl-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="160"/>
          <pl-table-column align="center" label="更新时间" prop="updateTime" min-width="160" sortable/>
          <pl-table-column align="center" label="管理" width="180">
            <template slot-scope="scope">
              <el-button type="primary" @click="showUpdate(scope.row.id)">修改</el-button>
              <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                             title="是否确定删除该圈次？" @onConfirm="removePlan(scope.row.id)">
                <el-button type="danger" slot="reference" style="margin-left: 8px">删除</el-button>
              </el-popconfirm>
            </template>
          </pl-table-column>
        </pl-table>
      </el-collapse-item>
    </el-collapse>

    <!-- 新建/编辑圈次dialog -->
    <el-dialog class="telemetry-plan__edit-dialog" :title="textMap[dialog.status]"
               :visible.sync="dialog.createOrUpdateVisible"
               :close-on-click-modal=false>
      <el-form :model="tempPlan" label-position="right" label-width="80px" style='width: 300px; margin-left:50px;'>
        <el-form-item label="站点" required>
          <el-input type="text" v-model="tempPlan.station"/>
        </el-form-item>
        <el-form-item label="开始时间" required>
          <el-date-picker v-model="tempPlan.startTime" type="datetime" placeholder="选择日期时间"
                          value-format="yyyy-MM-dd HH:mm:ss">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间" required>
          <el-date-picker v-model="tempPlan.endTime" type="datetime" placeholder="选择日期时间"
                          value-format="yyyy-MM-dd HH:mm:ss">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="时长(min)" required>
          <el-input type="text" v-model="tempPlan.duration"/>
        </el-form-item>
        <el-form-item label="最高仰角(°)" required>
          <el-input type="text" v-model="tempPlan.angle"/>
        </el-form-item>
        <el-form-item label="更新时间" required v-if="dialog.status==='update'">
          <el-input type="text" v-model="tempPlan.updateTime" disabled/>
        </el-form-item>
        <el-form-item label="卫星型号" required>
          <el-select v-model="tempPlan.satelliteId" placeholder="请选择卫星型号">
            <el-option v-for="item in satelliteOptions" :key="item.value" :label="item.label" :value="item.value"/>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialog.createOrUpdateVisible=false">取 消</el-button>
        <el-button v-if="dialog.status === 'create'" type="success" @click="createOrUpdatePlan">创 建</el-button>
        <el-button v-else type="primary" @click="createOrUpdatePlan">修 改</el-button>
      </div>
    </el-dialog>

    <!-- 批量新建圈次dialog -->
    <el-dialog class="telemetry-plan__edit-dialog" :title="textMap[dialog.status]"
               :visible.sync="dialog.createBatchVisible"
               :close-on-click-modal=false>
      <el-form :model="tempPlan" label-position="right" label-width="80px" style='width: 90%; margin-left:50px;'>
        <el-form-item label="卫星型号" required>
          <el-select v-model="batch.satelliteId" placeholder="请选择卫星型号">
            <el-option v-for="item in satelliteOptions" :key="item.value" :label="item.label" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item label="示例文本" required>
          <el-input type="textarea" :value="batch.example" autosize disabled/>
        </el-form-item>
        <el-form-item label="圈次信息" required>
          <el-input type="textarea" v-model="batch.content" :autosize="{ minRows: 8, maxRows:14}"
                    @input="onBatchContentInput"/>
        </el-form-item>
        <el-form-item label="解析数据" required v-if="batch.plans">
          <pl-table :data="batch.plans" element-loading-text="拼命加载中" border fit highlight-current-row stripe>
            <pl-table-column align="center" label="序号" prop="id" width="70"/>
            <pl-table-column align="center" label="站点" prop="station" min-width="80"/>
            <pl-table-column align="center" label="开始时间" prop="startTime" min-width="150" sortable/>
            <pl-table-column align="center" label="结束时间" prop="endTime" min-width="150" sortable/>
            <pl-table-column align="center" label="时长(min)" prop="duration" min-width="100" sortable/>
            <pl-table-column align="center" label="最高仰角(°)" prop="angle" min-width="100" sortable/>
          </pl-table>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialog.createBatchVisible = false">取 消</el-button>
        <el-button type="success" @click="createBatchPlan">创 建</el-button>
      </div>
    </el-dialog>

    <!-- 右下角操作区 -->
    <div class="telemetry-plan__operation-container">
      <el-button type="primary" icon="el-icon-save" circle @click="showCreate"></el-button>
      <el-button type="primary" icon="el-icon-save-batch" circle @click="showCreateBatch"></el-button>
    </div>
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import globalFunction from 'utils/globalFunction'

export default {
  data () {
    return {
      collapseActive: ['1', '2'],
      table: {
        expiredData: [], // 已过境计划
        unexpiredData: [], // 未过境计划
        expiredHeight: 410,
        unexpiredHeight: 410
      },
      search: {
        unexpired: {
          isShow: true,
          satelliteId: null,
          timeType: 1,
          timeRange: null,
          station: '',
          timePickerOptions: {
            shortcuts: [
              this.$fun.generateShortcut('近3时', 'hour', -3),
              this.$fun.generateShortcut('近6时', 'hour', -6),
              this.$fun.generateShortcut('近12时', 'hour', -12),
              this.$fun.generateShortcut('近1天', 'day', -1),
              this.$fun.generateShortcut('近2天', 'day', -2),
              this.$fun.generateShortcut('近3天', 'day', -3),
              this.$fun.generateShortcut('近1周', 'day', -7)
            ]
          }
        },
        expired: {
          isShow: true,
          satelliteId: null,
          timeType: 1,
          timeRange: null,
          station: '',
          timePickerOptions: {
            shortcuts: [
              this.$fun.generateShortcut('近3时', 'hour', 3),
              this.$fun.generateShortcut('近6时', 'hour', 6),
              this.$fun.generateShortcut('近12时', 'hour', 12),
              this.$fun.generateShortcut('近1天', 'day', 1),
              this.$fun.generateShortcut('近2天', 'day', 2),
              this.$fun.generateShortcut('近3天', 'day', 3),
              this.$fun.generateShortcut('近1周', 'day', 7)
            ]
          }
        }
      },
      satelliteOptions: [], // 卫星型号
      isTableLoading: false, // 数据加载等待动画
      includeExpired: true, // 是否显示已过的圈次
      dialog: {
        status: 'create',
        createOrUpdateVisible: false,
        createBatchVisible: false
      },
      textMap: {
        update: '编辑圈次',
        create: '新建圈次',
        createBatch: '批量新建圈次'
      },
      tempPlan: {
        id: null,
        station: '',
        startTime: '',
        endTime: '',
        duration: '',
        angle: '',
        updateTime: '',
        status: null,
        satelliteId: null
      },
      batch: {
        example: '序号\t站点\t\t开始时间(北京)\t\t结束时间(北京)\t\t时长(min)\t\t最高仰角(°)\n' +
            '1\t中卫\t\t2020/08/21 19:26:18\t2020/08/21 19:45:25\t19.100\t\t40.100\n' +
            '2\t中卫\t\t2020/08/22 18:36:55\t2020/08/22 18:55:45\t18.800\t\t34.300\n' +
            '3\t中卫\t\t2020/08/23 17:47:26\t2020/08/23 18:06:03\t18.600\t\t31.000\n' +
            '4\t中卫\t\t2020/08/24 15:48:20\t2020/08/24 15:48:23\t19.400\t\t62.600\n' +
            '5\t中卫\t\t2020/08/25 18:02:00\t2020/08/25 18:21:01\t19.000\t\t37.800\n' +
            '6\t中卫\t\t2020/08/26 17:12:35\t2020/08/26 17:31:19\t18.700\t\t32.900\n' +
            '7\t中卫\t\t2020/08/27 16:23:04\t2020/08/27 16:41:37\t18.500\t\t30.400',
        content: '',
        satelliteId: null,
        plans: []
      }
    }
  },
  mounted () {
    this.getTelemetryPlans()
    this.getSatelliteOptions()
    this.calcTableHeight()
  },
  methods: {
    async listPlanByCondition (isExpired) {
      let isExpiredStr = isExpired ? 'expired' : 'unexpired'
      let condition = this.search[isExpiredStr]
      let { satelliteId, timeType, timeRange, station } = condition
      let promise = await TelemetryPlanModel.getTelemetryPlans(isExpired, satelliteId, timeType, timeRange, station)
      this.table[`${isExpiredStr}Data`] = promise.data.info
    },
    debounceListPlanByCondition: globalFunction.debounce(
        function (isExpired) {
          /* 注意，不能写成箭头函数形式 否则访问不到vm this */
          this.listPlanByCondition(isExpired)
        }, 500),
    async getSatelliteOptions () {
      this.satelliteOptions = []
      let promise = await SatelliteModel.getSatellites()
      let satellites = promise.data.info
      satellites.forEach(item => {
        let option = {
          label: item.cnName,
          value: item.id
        }
        this.satelliteOptions.push(option)
      })
    },
    async getTelemetryPlans () {
      /* 已过境计划 */
      let promise1 = await TelemetryPlanModel.getTelemetryPlans(true)
      this.table.expiredData = promise1.data.info
      /* 未过境计划 */
      let promise2 = await TelemetryPlanModel.getTelemetryPlans(false)
      this.table.unexpiredData = promise2.data.info
    },
    showCreateBatch () {
      /* 清空batch对象 */
      this.emptyBatch()
      /* 显示dialog */
      this.dialog.status = 'createBatch'
      this.dialog.createBatchVisible = true
    },
    showCreate () {
      /* 清空temp信息 */
      this.$fun.emptyObj(this.tempPlan)
      /* 显示dialog */
      this.dialog.status = 'create'
      this.dialog.createOrUpdateVisible = true
    },
    async showUpdate (planId) {
      /* 清空temp信息 */
      this.$fun.emptyObj(this.tempPlan)
      /* 置为正确信息 */
      let promise = await TelemetryPlanModel.getTelemetryPlanById(planId)
      let plan = promise.data.info
      this.setTempPlanByObj(plan)
      /* 显示dialog */
      this.dialog.status = 'update'
      this.dialog.createOrUpdateVisible = true
    },
    async createBatchPlan () {
      /* 校验是否选择了卫星型号 */
      if (!this.batch.satelliteId) {
        this.$toast.showMessage('未选择卫星型号!', 'error')
        return
      }
      if (!this.batch.plans) {
        this.$toast.showMessage('测控圈次信息为空!', 'error')
        return
      }
      let promise = await TelemetryPlanModel.createBatch(JSON.stringify(this.batch.plans))
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`${this.textMap[this.dialog.status]}${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.dialog.createBatchVisible = false
        this.emptyBatch()
      }
      await this.getTelemetryPlans()
    },
    async createOrUpdatePlan () {
      let { id, station, startTime, endTime, duration, angle, status, satelliteId } = this.tempPlan
      if (!this.checkTempPlan()) {
        return
      }
      let promise = await TelemetryPlanModel.createOrUpdate(id, station, startTime, endTime, duration, angle, status, satelliteId)
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`${this.textMap[this.dialog.status]}${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.dialog.createOrUpdateVisible = false
        this.$fun.emptyObj(this.tempPlan)
      }
      await this.getTelemetryPlans()
    },
    async removePlan (planId) {
      let promise = await TelemetryPlanModel.remove(planId)
      if (promise.data.status) {
        this.$toast.showMessage('删除圈次成功', 'success')
        await this.getTelemetryPlans()
      }
    },
    setTempPlan (id, station, startTime, endTime, duration, angle, status, satelliteId, updateTime = null) {
      this.tempPlan.id = id
      this.tempPlan.station = station
      this.tempPlan.startTime = startTime
      this.tempPlan.endTime = endTime
      this.tempPlan.duration = duration
      this.tempPlan.angle = angle
      this.tempPlan.status = status
      this.tempPlan.satelliteId = satelliteId
      this.tempPlan.updateTime = updateTime
    },
    setTempPlanByObj (plan) {
      let { id, station, startTime, endTime, duration, angle, status, satelliteId, updateTime } = plan
      this.setTempPlan(id, station, startTime, endTime, duration, angle, status, satelliteId, updateTime)
    },
    checkTempPlan () {
      let checkProps = ['station', 'startTime', 'endTime', 'duration', 'angle', 'satelliteId']
      for (let i = 0, len = checkProps.length; i < len; i++) {
        let key = checkProps[i]
        if (!this.tempPlan[key]) {
          this.$toast.showMessage(`${key}不能为空!`, 'error')
          return false
        }
      }
      let { startTime, endTime } = this.tempPlan
      if (new Date(startTime).getTime() - new Date(endTime).getTime() > 0) {
        this.$toast.showMessage('结束时间不能早于开始时间!', 'error')
        return false
      }
      return true
    },
    onIncludeExpiredChange (status) {
      this.getTelemetryPlans()
    },
    onBatchContentInput () {
      if (!this.batch.satelliteId) {
        this.batch.content = ''
        this.$toast.showMessage('尚未选择卫星型号!', 'error')
        return
      }
      this.batch.plans = []
      /* 校验圈次信息是否符合格式 */
      let plans = []
      let contents = this.batch.content.split('\n')
      let reg = /(\d+)\s+([\u4E00-\u9FA5]+)\s+(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})\s+(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})\s+(\d+.*\d*)\s+(\d+.*\d*)/
      for (let i = 0, len = contents.length; i < len; i++) {
        let content = contents[i]
        let isValid = reg.test(content)
        if (!isValid) {
          continue
        }
        let { $1, $2, $3, $4, $5, $6 } = RegExp
        let plan = {
          id: $1.trim(),
          station: $2.trim(),
          startTime: $3.trim(),
          endTime: $4.trim(),
          duration: $5.trim(),
          angle: $6.trim(),
          satelliteId: this.batch.satelliteId
        }
        if (new Date($3).getTime() > new Date($4).getTime()) {
          this.$toast.showMessage(`序号为${$1}的圈次结束时间早于开始时间!`, 'error')
          continue
        }
        plans.push(plan)
      }
      this.batch.plans = plans
    },
    emptyBatch () {
      let { example } = this.batch
      this.$fun.emptyObj(this.batch)
      this.batch.example = example
    },
    /**
     * 设置table高度
     */
    calcTableHeight () {
      if (!this.collapseActive.length) {
        this.search.expired.isShow = this.search.unexpired.isShow = false
        return
      }
      /* 计算collapse内剩余高度 */
      let clientHeight = document.body.clientHeight
      let tableStart = document.getElementsByClassName('el-collapse')[0].offsetTop
      let remainingHeight = clientHeight - tableStart

      /* 根据collapse-item展开情况不同赋予高度 */
      if (this.collapseActive.length === 2) { // 两个collapse都展开
        this.table.expiredHeight = this.table.unexpiredHeight = remainingHeight / 2 - 62
        this.search.expired.isShow = this.search.unexpired.isShow = true
      } else { // 只有其中一个collapse展开
        let isExpiredActive = this.collapseActive.some(item => {
          return item === '2' // 已过境的激活标志为'2'
        })
        if (isExpiredActive) { // 已过境圈次 item展开
          this.table.expiredHeight = remainingHeight - 116
          this.search.expired.isShow = true
          this.search.unexpired.isShow = false
        } else {
          this.table.unexpiredHeight = remainingHeight - 116
          this.search.expired.isShow = false
          this.search.unexpired.isShow = true
        }
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$iconContainerSize: 6px;
$iconSize: 26px;

.telemetry-plan {
  /* 右下角操作按钮区 */
  &__operation-container {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 10px;
    align-items: flex-end;

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 添加按钮 */
      .el-icon-save {
        background: url("../../icons/png/save.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }

      /* 批量添加按钮 */
      .el-icon-save-batch {
        background: url("../../icons/png/saveBatch.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
  }

  /* 整个collapse */
  &__collapse-main {
    .el-collapse-item__content {
      &::-webkit-scrollbar {
        display: none;
      }

      padding-bottom: 10px !important;
    }

    .telemetry-plan {
      /* collapse 标题 */
      &__collapse-title {
        font-weight: bold;
        white-space: nowrap
      }

      /* collapse上的搜索bar */
      &__search-bar {
        width: 80vw;
        display: flex;
        justify-content: flex-end;
        margin-right: 80px;

        /* 搜索条件间的间距 */
        & > div {
          margin-left: 30px;
          /* 搜索span和输入框间的间距 */
          & > span {
            margin-right: 8px;
          }
        }
      }
    }

    .el-table__body-wrapper {
      transition: height 0.5s !important;
    }
  }

  /* 新建/编辑/批量新建圈次dialog */
  &__edit-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }
  }
}
</style>
