<template>
  <div>
    <el-dialog
      title="拒绝"
      :visible.sync="dialogVisible"
      width="30%"
      :before-close="handleClose"
    >
      <div>
        <el-form
          :model="rejectForm"
          ref="reject"
          label-width="100px"
          class="demo-ruleForm"
        >
          <el-form-item
            label="拒绝原因"
            :rules="[{ required: true, message: '拒绝原因不能为空' }]"
          >
            <el-input
              v-model="rejectForm.description"
              placeholder="请输入拒绝原因"
              type="textarea"
              :autosize="{
                minRows: 6,
              }"
              autocomplete="off"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="reject" :loading="loading">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import store from 'store/store'
export default {
  data() {
    return {
      dialogVisible: false,
      loading: false,
      rejectForm: {
        description: '',
      },
    }
  },
  methods: {
    handleClose() {
      this.rejectForm.description = ''
      this.dialogVisible = false
    },
    async reject() {
      this.loading = true
      const res = await InstructionTemplateModel.instructionApplicationReject({
        dataId: this.checkDataId,
        description: this.rejectForm.description,
      })
      if (res.data.status) {
        this.loading = false
        this.handleClose()
        this.$toastUtil.showMessage('已拒绝', 'success')
        store.commit('instructionGenerator/SET_IS_CHECK', false)
        store.commit('instructionGenerator/SET_IS_REJECT', false)
      }
      this.loading = false
    },
  },
  mounted() {
    this.$EventBus.$on('showRejectDialog', () => {
      this.dialogVisible = true
    })
  },
  computed: {
    ...mapState({
      checkDataId: (state) => state.instructionGenerator.checkDataId,
    }),
  },
}
</script>

<style></style>
