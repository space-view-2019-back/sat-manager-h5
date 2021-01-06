<template>
  <div>
    <el-dialog :title="activeTab" :visible.sync="visible" :before-close="onDialogClose">
      <el-tabs v-model="activeTab" style="height:45vh;overflow-y: scroll" v-if="data">
        <!-- 数传任务编辑Tab -->
        <el-tab-pane label="数传参数管理" name="数传参数管理">
          <el-form label-width="120px">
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
              <el-select v-model="data.receiveStatus" placeholder="请选择">
                <el-option :key="1" label="未接收" :value="1"></el-option>
                <el-option :key="2" label="已接收" :value="2"></el-option>
                <el-option :key="2" label="接收失败" :value="3"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="上注圈次" required>
              <el-button type="text" @click="onSelectPlan()">
                {{ (data.scheduledPlan && data.scheduledPlan.code) || '圈次选择' }}
              </el-button>
            </el-form-item>
            <el-form-item label="接收图像数" required>
              <el-input type="number" v-model="data.receivePictureNumber"
                        style="width: 220px;" placeholder="请输入任务接收图像数"/>
            </el-form-item>
            <el-form-item label="任务备注" required>
              <el-input type="textarea" :rows="3" v-model="data.description"
                        style="width: 220px;" placeholder="请输入任务备注信息"/>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 值班管理Tab -->
        <el-tab-pane label="数传日志管理" name="数传日志管理">
          <el-form label-position="right" label-width="120px">
            <el-form-item label="分系统日志" required>
              <transition-group
                  enter-active-class="animate__animated animate__slideInLeft animate__faster"
                  leave-active-class="animate__animated animate__fadeOutRight animate__faster">
                <p v-for="(item,index) in planLogs" :key="item.key||item.id"
                   class="task-manage-dialog__system-log-item">
                  <el-select v-model="planLogs[index].systemType"
                             placeholder="分系统类别" style="width: 125px;" clearable>
                    <el-option v-for="item in option.systemType"
                               :key="item" :label="item" :value="item"/>
                  </el-select>
                  <el-input type="text" placeholder="请输入分系统描述" style="width: 420px"
                            v-model="planLogs[index].content"/>
                  <i class="el-icon-circle-plus task-manage-dialog__plan-log-plus"
                     @click="addPlanLog(index)"/>
                  <i v-if="index" class="el-icon-remove task-manage-dialog__plan-log-plus"
                     @click="minusPlanLog(index)"/>
                </p>
              </transition-group>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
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
import PlanLogModel from 'api/PlanLogModel'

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
      activeTab: '数传参数管理',
      planLogs: [], // 圈次分系统日志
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
        modeOption: ['顺序回放', '视频回放'],
        systemType: ['数传', '地面站']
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
      let promise
      switch (this.activeTab) {
        case '数传参数管理': {
          let tempTask = this.$objectUtil.deepClone(this.data)
          tempTask.scheduledPlan = null
          promise = await DataTransmissionTaskModel.update(tempTask)
        }
          break
        case '数传日志管理':
          promise = await PlanLogModel.saveOrUpdatePlanLogs(this.planLogs)
          break
        default:
      }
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
    },
    addPlanLog (index) {
      this.planLogs.splice(index + 1, 0, {
        key: this.$fun.getUUID(),
        systemType: null,
        content: '',
        planId: this.data.id,
        planType: 2
      })
    },
    minusPlanLog (index) {
      this.planLogs.splice(index, 1)
    },
    async getPlanLogsByPlanId (id) {
      let promise = await PlanLogModel.getPlanLogsByPlanId(id)
      this.planLogs = promise.data.info
      if (!this.planLogs.length) {
        this.planLogs = [{
          key: this.$fun.getUUID(), // 随便给个ID
          systemType: null,
          content: '',
          planId: id,
          planType: 2
        }]
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.task-manage-dialog {
  &__plan-log-item {
    white-space: nowrap;
    margin-bottom: 8px;

    .el-input:nth-child(2) {
      margin-left: 10px;
    }
  }

  &__plan-log-plus {
    font-size: 30px;
    margin-left: 8px;
    vertical-align: middle
  }
}
</style>
