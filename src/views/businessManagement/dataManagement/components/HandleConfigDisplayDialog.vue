<template>
  <el-dialog title="数据处理配置" :visible.sync="visible" width="50%" append-to-body>
    <el-form label-width="180px" label-suffix="：">
      <template v-for="(option,index) in configOptions">
        <el-form-item required :label="option.name" :key="index">
          <handle-config-component-adapter
            :readonly=true
            :component="option.component"
            :value.sync="option.selected"
            :options="option.options"
          />
        </el-form-item>
      </template>
    </el-form>
  </el-dialog>
</template>

<script>
import { cloneDeep } from 'lodash'
import eventBusMixin from '@/mixins/eventBusMixin'
import HandleConfigComponentAdapter from './HandleConfigComponentAdapter'

export default {
  mixins: [eventBusMixin],
  components: { HandleConfigComponentAdapter },
  data () {
    return {
      visible: false,
      /* 解析配置 */
      configOptions: [],
      eventBusEvents: [{
        name: 'openHandleConfigDisplayDialog',
        callback: (configOptions) => {
          this.openDialog(cloneDeep(configOptions))
        }
      }]
    }
  },
  methods: {
    /**
     * Dialog显示后处理逻辑
     * @param configOptions 数据处理配置数组
     */
    openDialog (configOptions) {
      this.configOptions = configOptions
      this.visible = true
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
