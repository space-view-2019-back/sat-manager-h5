<template>
  <el-dialog title="数据详情" v-if="taskData" :visible.sync="visible" width="1500px" top="5vh" append-to-body>
    <el-descriptions title="数据信息" :column="4">
      <el-descriptions-item label="数据类型">
        <el-tag size="small">
          {{ dataTypeMap.get(taskData.type) }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="数据名称" :span="2">
        {{ taskData.name }}
      </el-descriptions-item>
      <el-descriptions-item label="数据大小">
        {{ globalFunction.convertFileSize(taskData.size) }}
      </el-descriptions-item>

      <el-descriptions-item label="数据位置">
        {{ enums.filePathEnum.getLabelByValue(taskData.pathType) }}
      </el-descriptions-item>
      <el-descriptions-item label="数据路径" :span="2">
        {{ taskData.path }}
      </el-descriptions-item>
      <el-descriptions-item label="处理状态">
        <span
          :style="{color:enums.handleStatusColorEnum[enums.handleStatusEnum.getFieldByValue(taskData.status)].value}">
            {{ `${enums.handleStatusEnum.getLabelByValue(taskData.status)}` }}
          </span>
      </el-descriptions-item>

      <el-descriptions-item label="入库时间">
        {{ taskData.insertTime }}
      </el-descriptions-item>
      <el-descriptions-item label="最近处理时间">
        {{ taskData.updateTime }}
      </el-descriptions-item>
      <el-descriptions-item label="文件存活状态">
        {{ taskData.isDeleted ? '已删除' : '存在' }}
      </el-descriptions-item>
      <el-descriptions-item label="处理状态描述">
        {{ taskData.statusDesc || '无' }}
      </el-descriptions-item>
    </el-descriptions>

    <el-descriptions v-if="taskInfo.task" title="任务信息" :column="4">
      <el-descriptions-item label="任务类型">
        <el-tag size="small">
          {{ enums.taskTypeEnum.getLabelByValue(taskData.taskType) }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="任务代号">
        {{ taskInfo.task.code }}
      </el-descriptions-item>
      <el-descriptions-item label="地面站">
        {{ taskInfo.station && taskInfo.station.name }}
      </el-descriptions-item>
      <el-descriptions-item label="任务描述">
        {{ taskInfo.task.description || '无' }}
      </el-descriptions-item>

      <el-descriptions-item label="预计开始时间">
        {{ taskInfo.task.scheduledStartTime }}
      </el-descriptions-item>
      <el-descriptions-item label="预计结束时间">
        {{ taskInfo.task.scheduledEndTime }}
      </el-descriptions-item>
      <el-descriptions-item label="实际开始时间">
        {{ taskInfo.task.actualStartTime || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="实际结束时间">
        {{ taskInfo.task.actualEndTime || '无' }}
      </el-descriptions-item>
    </el-descriptions>

    <div>
      <div class="description-title">处理记录</div>
      <vxe-table
        :height="400"
        ref="dataTable"
        :data="handleLogTable.data"
        show-overflow="tooltip"
        :row-config="{height:150}"
        v-loading="handleLogTable.loading"
        element-loading-text="拼命加载中">
        <vxe-column title="序号" type="seq" align="center" width="60"/>
        <vxe-column title="处理类型" align="center" width="110">
          <template #default="{ row }">
            <el-tag>
              {{ JSON.parse(row.handleConfig).name }}
            </el-tag>
          </template>
        </vxe-column>
        <vxe-column title="处理配置" align="center" width="110">
          <template #default="{ row }">
            <el-button
              type="text"
              @click="openHandleConfigDisplayDialog(row.handleConfig)">
              查看配置
            </el-button>
          </template>
        </vxe-column>
        <vxe-column title="处理状态" align="center" min-width="600">
          <template #default="{ row }">
            <el-steps :active="0" align-center>
              <el-step
                v-for="(config,index) in row.childrenData"
                :key="index"
                :status="config.status"
                :title="config.title">
                <template slot="description">
                  <span v-html="getStepDescription(config)"/>
                </template>
              </el-step>
            </el-steps>
          </template>
        </vxe-column>
        <vxe-column title="处理人员" align="center" width="120">
          <template #default="{ row }">
            {{ row.operateUser }}
          </template>
        </vxe-column>
      </vxe-table>
    </div>

    <handle-config-display-dialog/>
  </el-dialog>
</template>

<script>

import { mapState } from 'vuex'
import enums from '../enums/enums'
import eventBusMixin from '@/mixins/eventBusMixin'
import globalFunction from '@/utils/globalFunction'
import HandleConfigDisplayDialog from './HandleConfigDisplayDialog'
import TaskDataModel from '@/api/sat-basic/TaskDataModel'
import threadUtil from '@/utils/threadUtil'

export default {
  mixins: [eventBusMixin],
  components: { HandleConfigDisplayDialog },
  data () {
    return {
      enums: enums,
      globalFunction: globalFunction,
      visible: false,
      taskData: null,
      taskInfo: {
        task: null,
        station: null
      },
      handleLogTable: {
        data: [],
        loading: false
      },
      eventBusEvents: [{
        name: 'openTaskDataDetailDialog',
        callback: (taskData) => {
          this.openDialog(taskData)
        }
      }]
    }
  },
  methods: {
    async openDialog (taskData) {
      this.taskData = taskData
      this.taskInfo.task = this.taskData.telemetryPlan || this.taskData.dataTransmissionTask
      if (this.taskInfo.task) {
        this.taskInfo.station = this.taskInfo.task.receiveStation || this.taskInfo.task.station
      }
      this.handleLogTable.data = []
      await this.getHistoryLog()
      this.visible = true
      await threadUtil.sleep(5000)
      this.updateHistoryLogRegularly()
    },
    /**
     * 打开数据配置展示页面
     */
    openHandleConfigDisplayDialog (handleConfig) {
      if (!handleConfig) {
        this.$toastUtil.showErrorMessage('对应任务数据处理配置不存在！')
        return
      }
      let config = JSON.parse(handleConfig)
      if (!config.options) {
        this.$toastUtil.showErrorMessage('对应任务数据处理配置异常！')
        return
      }
      this.$EventBus.$emit('openHandleConfigDisplayDialog', config.options)
    },
    /**
     * 获取任务数据历史处理日志
     */
    async getHistoryLog () {
      let promise = await TaskDataModel.getHistoryLog(this.taskData.id)
      if (promise.data.status) {
        this.handleLogTable.data = promise.data.info
      }
    },
    /**
     * 获取处理步骤条描述
     */
    getStepDescription (step) {
      const description = step.description || ''
      if (!step.updateTime) {
        return description
      }
      return step.updateTime + '<br/>' + description
    },
    /**
     * 定时更新表格数据
     */
    async updateHistoryLogRegularly () {
      while (true) {
        if (!this.visible) {
          break
        }
        await this.getHistoryLog()
        await threadUtil.sleep(5000)
      }
    }
  },
  computed: {
    ...mapState({
      dataTypeMap: state => state.dataManagement.dataTypeMap
    })
  },
  watch: {}
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.description-title {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 20px
}

.el-descriptions:not(:first-child), .description-title {
  margin-top: 20px;
}

::v-deep .el-steps {
  overflow-y: scroll;

  &::-webkit-scrollbar {
    display: unset !important;
  }

  &::-webkit-scrollbar {
    height: 5px;
  }

  .el-step {
    user-select: none;
    min-width: 200px;
    min-height: 75px;

    .el-step__title {
      font-size: 13px;
      text-overflow: ellipsis;
    }

    .is-process {
      color: #409eff;
      border: #409eff;
    }
  }
}
</style>
