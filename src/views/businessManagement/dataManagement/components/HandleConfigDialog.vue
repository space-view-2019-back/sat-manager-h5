<template>
  <el-dialog title="数据处理配置" :visible.sync="visible" width="50%" append-to-body>
    <el-form label-width="180px" label-suffix="：">
      <el-form-item required label="处理方式">
        <el-select
          v-model="form.handleType"
          placeholder="请选择数据处理方式"
          @change="onHandleTypeChange">
          <el-option
            v-for="item in configOptions"
            :key="item.name"
            :label="item.name"
            :value="item.name">
          </el-option>
        </el-select>
      </el-form-item>

      <template v-for="option in selectedConfig.options">
        <el-form-item required :label="option.name" :key="option.name">
          <handle-config-component-adapter
            :key="`${openUniqueId}_${taskData.id}_${option.name}`"
            :component="option.component"
            :value.sync="option.selected"
            :options="option.options"
          />
        </el-form-item>
      </template>
    </el-form>

    <span slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" @click="handleTaskData">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { cloneDeep } from 'lodash'
import eventBusMixin from '@/mixins/eventBusMixin'
import TaskDataModel from '@/api/sat-basic/TaskDataModel'
import HandleConfigComponentAdapter from './HandleConfigComponentAdapter'

export default {
  mixins: [eventBusMixin],
  components: { HandleConfigComponentAdapter },
  data () {
    return {
      visible: false,
      /* 被处理的任务数据 */
      taskData: null,
      /* open unique id，每次打开dialog生成的唯一id，用于刷新HandleConfigComponentAdapter */
      openUniqueId: '',
      /* form表格数据 */
      form: {
        handleType: null
      },
      /* 用户已选解析配置 */
      selectedConfig: {},
      /* 用户可选解析配置 */
      configOptions: [],
      eventBusEvents: [{
        name: 'openHandleConfigDialog',
        callback: (taskData, configOptions) => {
          this.openDialog(taskData, configOptions)
        }
      }]
    }
  },
  methods: {
    /**
     * Dialog显示后处理逻辑
     * @param taskData 被处理的任务数据
     * @param configOptions 数据处理可选配置数组
     */
    openDialog (taskData, configOptions) {
      this.taskData = taskData
      this.configOptions = configOptions
      this.openUniqueId = this.$fun.getSnowFlakeId()

      /* 默认选择第一种处理方式 */
      this.selectedConfig = this.configOptions[0]
      this.form.handleType = this.selectedConfig.name
      this.selectedConfig.selected = [this.taskData.id]

      this.visible = true
    },
    /**
     * 处理方式变更回调事件
     * @param value 新选择的数据处理方式
     */
    onHandleTypeChange (value) {
      this.selectedConfig = cloneDeep(this.configOptions.find(config => config.name === value))
      /* 设置数据id到配置中 */
      this.selectedConfig.selected = [this.taskData.id]
    },
    /**
     * 开始处理任务数据
     */
    async handleTaskData () {
      let promise = await TaskDataModel.handleTaskData(this.selectedConfig)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('任务数据处理已开始！')
        this.visible = true
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-dialog__body {
  display: flex;
  justify-content: center;
  width: 100%;

  .el-form {
    width: 92%;

    .el-form-item__content {
      margin-left: 200px !important;
      width: 300px;

      .el-input {
        width: 300px;
      }
    }
  }
}
</style>
