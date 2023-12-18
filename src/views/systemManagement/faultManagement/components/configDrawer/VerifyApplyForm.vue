<template>
  <div>
    <div class="verify-apply-left">
      <div class="item transfer" v-if="queryType === 1" @click="dialogVisible = true">
        <i class="el-icon-user"></i>
        <span>转交</span>
      </div>
      <el-popconfirm v-else title="是否确认撤销" @confirm="confirm">
        <div class="item cancel" slot="reference" v-loading="loadings.cancel">
          <svg class="icon">
            <use :xlink:href="'#iconshuaxin_2'" />
          </svg>
          <span>撤销</span>
        </div>
      </el-popconfirm>
    </div>

    <div class="verify-apply-right" v-if="queryType === 1 && auth('approveRule', $route)">
      <el-input v-model="description" size="small" clearable></el-input>
      <el-button size="small" @click="operateRule(false)" :loading="loadings.refuse">
        拒绝
      </el-button>
      <el-button
        type="primary"
        size="small"
        @click="operateRule(true)"
        :loading="loadings.agree"
      >
        同意
      </el-button>
    </div>

    <el-dialog
      title="转交"
      append-to-body
      :modal-append-to-body="false"
      :visible.sync="dialogVisible"
      custom-class="verify-apply-dialog"
    >
      <el-form
        :model="form"
        ref="formRef"
        :rules="rules"
        size="small"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="转交人" prop="transmitUserId">
          <el-select
            style="width: 440px"
            size="small"
            v-model="form.transmitUserId"
            placeholder="请选择"
            filterable
          >
            <el-option
              v-for="item in userList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            style="width: 440px"
            size="small"
            type="textarea"
            :rows="3"
            v-model="form.remarks"
            placeholder="请输入评论"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" size="mini">取 消</el-button>
        <el-button
          type="primary"
          size="mini"
          @click="submit"
          :loading="loadings.applyTransfer"
        >
          确 定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import WatchRuleModel from 'api/sat-basic/WatchRuleModel'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  props: {
    queryType: {
      type: Number,
      default: 1, // 1-待处理的 3-我发起的
    },
  },
  data() {
    return {
      loadings: {
        agree: false,
        refuse: false,
        applyTransfer: false,
        cancel: false,
      },
      description: '',
      form: {
        transmitUserId: '',
        remarks: '',
      },
      dialogVisible: false,
      rules: {
        transmitUserId: [{ required: true, message: '请选择转交人', trigger: 'change' }],
      },
    }
  },
  computed: {
    ...mapState({
      userList: (state) => state.faultManagement.userList,
    }),
  },
  methods: {
    /**
     * 审批
     */
    async operateRule(success) {
      const loadingKey = success ? 'agree' : 'refuse'
      this.loadings[loadingKey] = true
      const flowMainData = this.$store.state.faultManagement.flowMainData
      const versionIdList = Object.values(flowMainData)[0].versionId
      const promise = await WatchRuleModel.operateRule(
        [versionIdList],
        success,
        this.description
      )
      this.loadings[loadingKey] = false
      if (promise.data.status) {
        this.$message.success('操作成功')
        this.$EventBus.$emit('updateRuleList')
        this.$EventBus.$emit('showApplication', false)
      }
    },
    /**
     * 转交审批
     */
    submit() {
      this.$refs.formRef.validate(async (valid) => {
        if (valid) {
          this.loadings.applyTransfer = true
          const flowMainData = this.$store.state.faultManagement.flowMainData
          const versionId = Object.values(flowMainData)[0].versionId
          const { transmitUserId, remarks } = this.form
          const promise = await WatchRuleModel.applyTransfer(
            versionId,
            transmitUserId,
            remarks
          )
          this.loadings.applyTransfer = false
          if (promise.data.status) {
            this.form = {
              transmitUserId: '',
              remarks: '',
            }
            this.$message.success('操作成功')
            this.dialogVisible = false
            this.$EventBus.$emit('updateRuleList')
            this.$EventBus.$emit('showApplication', false)
          }
        }
      })
    },
    /**
     * 撤销
     */
    async confirm() {
      this.loadings.cancel = true
      const flowMainData = this.$store.state.faultManagement.flowMainData
      const versionId = Object.values(flowMainData)[0].versionId
      const promise = await WatchRuleModel.cancelApply(versionId)
      this.loadings.cancel = false
      if (promise.data.status) {
        this.$message.success('撤销成功')
        this.$EventBus.$emit('updateRuleList')
        this.$EventBus.$emit('showApplication', false)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.verify-apply-left {
  height: 100%;
  display: flex;
  margin-left: 16px;
  align-items: center;
  .item {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
  }
  .transfer {
    color: #409eff;
    &:hover {
      cursor: pointer;
      color: #66b8ff;
    }
  }
  .cancel {
    color: #0b0b0b;
    .icon {
      margin-left: 12px;
    }
    &:hover {
      cursor: pointer;
      color: #3f3f3f;
    }
  }
}
.verify-apply-right {
  width: 50%;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  .el-input {
    margin-right: 12px;
  }
}
</style>

<style lang="scss">
.verify-apply-dialog {
  width: 644px;
  right: 228px;
  margin-right: 0;
  .el-dialog__body {
    max-height: 160px;
    overflow: scroll;
  }
  .el-form-item__label {
    &::before {
      content: '*' !important;
      color: transparent;
    }
  }
  .is-required {
    .el-form-item__label {
      &::before {
        content: '' !important;
      }
      &::after {
        content: '*';
        position: relative;
        left: 2px;
        top: 2px;
        color: #f56c6c;
      }
    }
  }
}
</style>
