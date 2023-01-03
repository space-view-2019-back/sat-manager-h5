<template>
  <div class="task-management-condition__main-container">
    <div class="task-management-condition-bar__label-container">
      <p>任务条件：</p>
    </div>

    <div class="task-management-condition__condition-container">
      <el-form :inline="true">
        <!-- 任务类型选择 -->
        <el-form-item label="任务类型:">
          <el-select
            size="small"
            v-model="condition.taskType"
            placeholder="请选择"
            style="width: 150px">
            <el-option-group
              v-for="group in taskTypeGroup"
              :key="group.label"
              :label="group.label">
              <el-option
                v-for="item in group.options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :disabled="item.disabled">
              </el-option>
            </el-option-group>
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="任务时间:">
          <el-date-picker
            size="small"
            type="datetimerange"
            v-model="condition.timeRange"
            :picker-options="timePickerOptions"
            range-separator="至"
            class="param-query__time-condition"
            value-format="yyyy-MM-dd HH:mm:ss"
            start-placeholder="开始时间" end-placeholder="结束时间">
          </el-date-picker>
        </el-form-item>
        
        <el-form-item
          label="数传解析状态:"
          v-if="condition.taskType === enums.taskType.DATA_TRANSMISSION_TASK.value"
        >
          <el-select
            size="small"
            v-model="condition.datFileParseFlag"
            placeholder="请选择"
            style="width: 150px"
            clearable>
            <el-option
              v-for="item in taskDataStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <el-button
      v-if="auth('manage',$route,satellite) && condition.taskType === enums.taskType.TELEMETRY_PLAN.value"
      size="small"
      type="primary"
      style="margin-right: 10px"
      @click="openUploadInstructionDialog">
      上注管理
    </el-button>

    <el-button
      v-if="auth('manage',$route,satellite) && condition.taskType === enums.taskType.TELEMETRY_PLAN.value && !isMergeMode"
      size="small"
      type="primary"
      style="margin-right: 10px"
      @click="enableTelemetryPlanMergeMode">
      圈次合并
    </el-button>
    <el-button
      v-if="condition.taskType === enums.taskType.TELEMETRY_PLAN.value && isMergeMode"
      size="small"
      type="success"
      style="margin-right: 10px"
      @click="confirmTelemetryPlanMerge">
      确认合并
    </el-button>

    <el-button
      v-if="auth('manage',$route,satellite)"
      size="small"
      type="primary"
      style="margin-right: 40px"
      @click="showCreateDialog">
      添加任务
    </el-button>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import enums from 'views/businessManagement/taskManagement/enums/enums'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  data () {
    return {
      enums: enums,
      taskTypeGroup: [{
        label: '测控/数传',
        options: [{
          value: 1,
          label: '测控任务'
        }, {
          value: 2,
          label: '数传任务'
        }]
      }, {
        label: '载荷任务',
        options: [{
          value: 3,
          label: '成像任务'
        }]
      }],
      taskDataStatusOptions: [
        {
          label: '未处理',
          value: 0
        },
        {
          label: '处理中',
          value: 1
        },
        {
          label: '处理成功',
          value: 2
        },
        {
          label: '处理失败',
          value: 3
        },
      ],
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', 2, true),
          this.$fun.generateShortcut('近3天', 'day', 4, true),
          this.$fun.generateShortcut('近7天', 'day', 8, true),
          this.$fun.generateShortcut('近1月', 'month', 1, true)
        ]
      },
      condition: {
        taskType: 1,
        timeRange: [],
        /* 0-未处理 1-处理中 2-处理成功 3-处理失败 */
        datFileParseFlag: '',
      },
      isMergeMode: false
    }
  },
  mounted () {
    this.updateVuexCondition()
  },
  methods: {
    updateVuexCondition () {
      store.commit('taskManagement/SET_CONDITION', this.condition)
    },
    showCreateDialog () {
      const taskType = this.condition.taskType
      if (taskType === enums.taskType.TELEMETRY_PLAN.value) {
        this.$EventBus.$emit('showTelemetryPlanDialog')
      } else if (taskType === enums.taskType.DATA_TRANSMISSION_TASK.value) {
        this.$EventBus.$emit('showDataTransmissionTaskEditDialog')
      } else if (taskType === enums.taskType.IMAGING_TASK.value) {
        this.$EventBus.$emit('imagingTaskEditDialog')
      }
    },
    openUploadInstructionDialog () {
      this.$EventBus.$emit('openUploadInstructionDialog')
    },
    enableTelemetryPlanMergeMode () {
      this.isMergeMode = true
      this.$EventBus.$emit('enableMergeMode')
    },
    confirmTelemetryPlanMerge () {
      this.$EventBus.$emit('showConfirmMergeDialog')
      this.isMergeMode = false
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite
    })
  },
  watch: {
    satellite (newVal, oldVal) {
      this.condition.timeRange = null
      this.updateVuexCondition()
    },
    /**
     * 监控搜索条件，若有变化更新Vuex中存储值
     */
    condition: {
      handler (newVal, oldVal) {
        this.updateVuexCondition()
      },
      deep: true
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.task-management-condition__main-container {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #FFF;
  margin-top: 3px;

  .task-management-condition-bar__label-container {
    background-color: #f8f8f8;
    height: 100%;
    width: 5%;
    min-width: 85px;
    display: flex;
    align-items: center;

    > p {
      color: #515a6e;
      margin-left: 10%;
      font-size: 13px;
      font-weight: 600;
    }
  }

  .task-management-condition__condition-container {
    width: 98%;
    //margin-left: 2%;

    .el-form-item {
      margin-left: 1% !important;
      margin-bottom: 0 !important;
    }
  }
}
</style>
