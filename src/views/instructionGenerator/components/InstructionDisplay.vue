<template>
  <div>
    <el-input type="textarea"
              :value="templateInstruction"
              :autosize="{ minRows: 25, maxRows: 45}"
              class="instruction-generator-instruction-display__textarea"/>

    <div class="instruction-generator-instruction-display__submit-button">
      <el-button
        size="small" type="primary"
        v-clipboard:copy="templateInstruction"
        v-clipboard:success="onCopy"
        v-clipboard:error="onError">一键复制
      </el-button>
      <el-button size="small" @click="showInsAddDialog">
        添加到任务
      </el-button>
    </div>

    <instruction-add-dialog ref="instructionAddDialog"/>
  </div>

</template>

<script>
import { mapState } from 'vuex'
import enums from '../enums/enums'
import InstructionAddDialog from './InstructionAddDialog'

export default {
  components: { InstructionAddDialog },
  data () {
    return {}
  },
  methods: {
    onCopy (e) {
      this.$toastUtil.showNotification('提示', '指令复制成功', 'success', '1000')
    },
    onError (e) {
      this.$toastUtil.showNotification('提示', `复制失败${e}`, 'success', '1000')
    },
    showInsAddDialog () {
      if (!this.templateInstruction) {
        this.$toastUtil.showErrorMessage('添加指令为空')
        return
      }

      /* 组圈次指令对象 */
      let match
      let planInstructions = []
      let regex = /(.*)_(.*)\r\n(.*)/g
      while ((match = regex.exec(this.templateInstruction))) {
        let blockCategoryDesc = match[1]
        let insDesc = match[2]
        let insContent = match[3]
        let blockCategory = enums.blockCategory.getValueByLabel(blockCategoryDesc)

        planInstructions.push({
          instructionType: blockCategory,
          instructionTypeDesc: blockCategoryDesc,
          content: insContent,
          description: insDesc
        })
      }
      this.$refs.instructionAddDialog.openDialog(planInstructions)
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
