<template>
  <div>
    <el-dialog title="数传任务管理" :visible.sync="visible" :before-close="onDialogClose">
      <el-form label-width="120px" v-if="data" style="height: 45vh">
        <el-form-item label="数传模式" required>
          <el-select v-model="data.modeDescription" placeholder="请选择">
            <el-option v-for="item in option.modeOption"
                       :key="item" :label="item" :value="item"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="速传速率" required>
          <el-select v-model="data.transmissionRate" placeholder="请选择">
            <el-option :key="25" :label="'25Mbps'" :value="25"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="接收情况" required>
          <el-select v-model="data.isReceiveSuccess" placeholder="请选择">
            <el-option :key="1" label="已接收" :value="true"></el-option>
            <el-option :key="2" label="未接收" :value="false"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="上注圈次" required>
          <el-button type="text" @click="onSelectPlan()">
            {{ (data.scheduledPlan && data.scheduledPlan.code) || '圈次选择' }}
          </el-button>
        </el-form-item>
        <el-form-item label="接收图像数" required>
          <el-input type="number" v-model="data.receivePictureNumber"
                    style="width: 40%;" placeholder="请输入任务接收图像数"/>
        </el-form-item>
        <el-form-item label="任务备注" required>
          <el-input type="textarea" :rows="3" v-model="data.description"
                    style="width: 40%;" placeholder="请输入任务备注信息"/>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                       title="是否确定删除该圈次？" @onConfirm="removeTask">
          <el-button type="danger" slot="reference" style="float: left" size="medium">
            删除圈次
          </el-button>
        </el-popconfirm>
        <el-button @click="onDialogClose">取 消</el-button>
        <el-button type="success" @click="doSubmitTask">提 交</el-button>
      </div>
    </el-dialog>

    <!-- 上注圈次选择 -->
    <PlanSelectDialog :data="planSelectDialog"/>
  </div>
</template>

<script>
import DataTransmissionTaskModel from 'api/DataTransmissionTaskModel'
import PlanSelectDialog from 'views/businessManagement/missionPlanning/components/PlanSelectDialog'
import TelemetryPlanModel from 'api/TelemetryPlanModel'

export default {
  components: { PlanSelectDialog },
  props: {
    visible: {
      type: Boolean
    },
    data: {
      type: Object
    }
  },
  data () {
    return {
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
      option: {
        modeOption: ['顺序回放', '视频回放']
      }
    }
  },
  methods: {
    /**
     * 删除数传任务
     */
    async removeTask () {
      let promise = await DataTransmissionTaskModel.remove(this.data.id)
      if (promise.data.status) {
        this.$toastUtil.showMessage('数传任务删除成功！', 'success')
        this.$parent.getDataTransmissionTask()
        this.onDialogClose()
      } else {
        this.$toastUtil.showMessage(`数传任务删除错误！原因：${[promise.data.msg]}`, 'error')
      }
    },
    /**
     * 提交数传圈次修改
     */
    async doSubmitTask () {
      let tempTask = this.$objectUtil.deepClone(this.data)
      tempTask.scheduledPlan = null
      let promise = await DataTransmissionTaskModel.update(tempTask)
      if (promise.data.status) {
        this.$toastUtil.showMessage('数传圈次修改成功！', 'success')
        this.onDialogClose()
      } else {
        this.$toastUtil.showMessage(`数传圈次修改失败！原因为：${promise.data.msg}`, 'success')
      }
    },
    /**
     * 弹出遥测圈次选择框
     */
    async onSelectPlan () {
      this.planSelectDialog.visible = true
    },
    onDialogClose () {
      this.$parent.closeManageDialog()
    },
    async onPlanSelectDialogOpen () {
      let search = {
        passType: 2, // 仅查询已过境圈次
        satelliteId: this.data.satellite.id,
        timeType: 2, // 根据圈次计划结束时间筛选,
        timeRange: [this.$dateUtil.format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
          this.data.startTime]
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
    onSelectPlanConfirm (rowSelected) {
      this.data.scheduledPlanId = rowSelected.id
      this.data.scheduledPlan = rowSelected
      /* 隐藏上注圈次选择框，并初始化当前页数 */
      this.planSelectDialog.visible = false
      this.planSelectDialog.page.current = 1
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.task-manage-dialog {

}
</style>
