<template>
  <el-dialog title="指令发送确认" :visible.sync="visible" width="40%">
    <el-form ref="form" label-width="80px">
      <el-form-item label="指令名称">
        <el-input v-text="instructionRow&&instructionRow.name"></el-input>
      </el-form-item>
      <el-form-item label="指令内容">
        <el-input type="textarea" v-text="instructionContent"></el-input>
      </el-form-item>
    </el-form>

    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false" size="small">取 消</el-button>
      <el-button type="primary" @click="onSendConfirm" size="small">确定发送</el-button>
    </span>
  </el-dialog>
</template>

<script>
import InstructionModel from 'api/sat-instruction/InstructionModel'

export default {
  data () {
    return {
      visible: false,
      instructionRow: null,
      instructionContent: ''
    }
  },
  methods: {
    async showDialog (row) {
      this.instructionRow = row
      await this.showInsContent()
      this.visible = true
    },
    async showInsContent () {
      switch (this.instructionRow.type) {
        case 1:
        case 2: {
          let promise = await InstructionModel.showInsContent([this.instructionRow.id])
          let insContentData = promise.data.info[0]
          this.instructionContent = insContentData.contentBlock
          break
        }
        default: {
          this.instructionContent = this.instructionRow.content
        }
      }
    },
    onSendConfirm () {
      this.$parent.sendInsDirectly(this.instructionRow)
      this.visible = false
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
</style>
