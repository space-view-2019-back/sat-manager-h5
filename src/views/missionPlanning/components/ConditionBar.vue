<template>
  <div :class="[{'is-collapse':isCollapse},'condition-bar-container']">
    <div v-if="!isCollapse" class="label-container">
      <p>任务条件：</p>
    </div>

    <div class="condition-container" @click.stop="">
      <el-form :inline="true">
        <!-- 任务类型选择 -->
        <el-form-item label="任务类型:">
          <el-select size="small" v-model="condition.taskType" placeholder="请选择"
                     @change="onTaskTypeChange" style="width: 150px">
            <el-option-group
              v-for="group in taskTypeGroup" :key="group.label" :label="group.label">
              <el-option v-for="item in group.options" :key="item.value"
                         :label="item.label" :value="item.value" :disabled="item.disabled">
              </el-option>
            </el-option-group>
          </el-select>
        </el-form-item>

        <!-- 时间选择器 -->
        <el-form-item label="规划时间:">
          <el-date-picker
            size="small" v-model="condition.taskTime" type="datetimerange"
            :picker-options="timePickerOptions"
            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
            class="param-query__time-condition" value-format="yyyy-MM-dd HH:mm:ss"
            @change="onTaskTimeChange">
          </el-date-picker>
        </el-form-item>

        <!-- 遥测类型 -->
        <el-form-item label="轨道数据:">
          <el-button size="small" @click="showOrbitSelectPage">选择轨道</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 轨道选择页面 -->
    <OrbitSelectPage/>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import OrbitSelectPage from './OrbitSelectPage'

export default {
  components: {
    OrbitSelectPage
  },
  data () {
    return {
      taskTypeGroup: [{
        label: '测控/数传',
        options: [{
          value: '测控',
          label: '测控任务',
          disabled: false
        }, {
          value: '数传',
          label: '数传任务',
          disabled: false
        }, {
          value: '测控|数传',
          label: '测控+数传任务',
          disabled: true
        }]
      }, {
        label: '载荷任务',
        options: [{
          value: '成像',
          label: '成像任务'
        }]
      }],
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', -2, true),
          this.$fun.generateShortcut('近2天', 'day', -3, true),
          this.$fun.generateShortcut('近3天', 'day', -4, true),
          this.$fun.generateShortcut('近4天', 'day', -5, true),
          this.$fun.generateShortcut('近5天', 'day', -6, true),
          this.$fun.generateShortcut('近6天', 'day', -7, true),
          this.$fun.generateShortcut('近1周', 'day', -8, true),
          this.$fun.generateShortcut('近2周', 'day', -15, true)
        ]
      },
      condition: {
        taskType: '测控',
        taskTime: []
      }
    }
  },
  mounted () {
    this.initData()
  },
  methods: {
    showOrbitSelectPage () {
      if (this.condition.taskTime.length !== 2) {
        this.$toastUtil.showMessage('请先选择规划时间！', 'error')
        return
      }
      this.$EventBus.$emit('showOrbitSelectPage')
    },
    onTaskTypeChange (newValue) {
      store.commit('missionPlanning/SET_TASK_TYPE', newValue)
    },
    onTaskTimeChange () {
      store.commit('missionPlanning/SET_TASK_TIME', this.condition.taskTime)
    },
    initData () {
      this.condition.taskType = this.taskType || '测控'
      this.onTaskTypeChange(this.condition.taskType)

      this.condition.taskTime = this.taskTime
      this.onTaskTimeChange(this.condition.taskTime)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      taskType: state => state.missionPlanning.taskType,
      taskTime: state => state.missionPlanning.taskTime,
      isCollapse: state => state.missionPlanning.collapse.conditionBar
    })
  },
  watch: {
    taskType (newVal, oldVal) {
      this.condition.taskType = newVal || '测控'
    },
    taskTime (newVal, oldVal) {
      this.condition.taskTime = newVal
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.condition-bar-container {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #FFF;
  margin-top: 3px;

  .label-container {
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

  .condition-container {
    width: 98%;

    .el-form-item {
      margin-left: 1% !important;
      margin-bottom: 0 !important;
    }
  }
}

.is-collapse {
  border: unset;
  max-width: 0;
  margin-left: 14vw;
  background-color: unset;
  height: unset;

  ::v-deep .el-form-item {
    margin-right: 24px;
  }
}
</style>
