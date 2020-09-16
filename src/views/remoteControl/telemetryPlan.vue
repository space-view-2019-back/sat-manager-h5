<template>
  <div>
    <!-- 添加圈次 -->
    <div class="telemetry-plan__operation-container">
      <el-form>
        <el-form-item>
          <el-button type="primary" @click="showCreate">添加圈次</el-button>
          <el-button type="success" @click="showCreateBatch">批量添加圈次</el-button>
        </el-form-item>
      </el-form>

      <el-switch v-model="includeExpired" active-text="仅显示未过境圈次" @change="onIncludeExpiredChange"></el-switch>
    </div>
    <!-- 全部圈次信息显示 -->
    <pl-table :data="tableData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
              border fit highlight-current-row stripe>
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
          <el-button type="primary" @click="showUpdate(scope.$index)">修改</el-button>
          <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                         title="是否确定删除该圈次？" @onConfirm="removePlan(scope.$index)">
            <el-button type="danger" slot="reference" style="margin-left: 8px">删除</el-button>
          </el-popconfirm>
        </template>
      </pl-table-column>
    </pl-table>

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
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'

export default {
  data () {
    return {
      tableData: [], // 表格的数据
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
  },
  methods: {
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
      let promise = await TelemetryPlanModel.getTelemetryPlans(!this.includeExpired)
      this.tableData = promise.data.info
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
    showUpdate ($index) {
      /* 清空temp信息 */
      this.$fun.emptyObj(this.tempPlan)
      /* 置为正确信息 */
      let plan = this.tableData[$index]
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
    async removePlan ($index) {
      let plan = this.tableData[$index]
      let promise = await TelemetryPlanModel.remove(plan.id)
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
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.telemetry-plan {
  &__operation-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__edit-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }
  }
}
</style>
