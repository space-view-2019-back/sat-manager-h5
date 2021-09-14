<template>
  <div>
    <el-input type="textarea" :value="templateInstruction" :autosize="{ minRows: 25, maxRows: 45}"
              class="instruction-generator-instruction-display__textarea"/>
    <div class="instruction-generator-instruction-display__submit-button">
      <el-button size="small" type="primary"
                 v-clipboard:copy="templateInstruction"
                 v-clipboard:success="onCopy"
                 v-clipboard:error="onError">一键复制
      </el-button>
      <el-button size="small" @click="addToTask">
        添加到任务
      </el-button>
    </div>
  </div>

</template>

<script>
import { mapState } from 'vuex'

let vm
export default {
  data () {
    return {}
  },
  created () {
    vm = this
  },
  methods: {
    onCopy: e => {
      vm.$toastUtil.showNotification('提示', '指令复制成功'
        , 'success', '1000')
    },
    onError: e => {
      vm.$toastUtil.showNotification('提示', '复制失败' + e
        , 'success', '1000')
    },
    addToTask () {
      vm.$toastUtil.showNotification('提示', '功能开发中'
        , 'error', '1000')
    }
  },
  computed: {
    ...mapState({
      templateInstruction: state => typeof (state.instructionGenerator.templateInstruction) === 'string' ? state.instructionGenerator.templateInstruction : state.instructionGenerator.templateInstruction.join('')
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-generator-instruction-display {
  height: 99%;

  &__textarea {
    margin-bottom: 15px;
  }

  &__submit-button {
    display: flex;
    justify-content: right;
  }
}
</style>
