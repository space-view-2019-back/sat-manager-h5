<template>
  <div>
    <div class="title">基础信息</div>
    <div class="title-desc">创建规则所需要的必要信息</div>
    <el-form
      :model="ruleForm"
      :rules="rules"
      ref="ruleForm"
      label-width="100px"
      label-position="left"
      class="demo-ruleForm"
      size="small"
    >
      <el-form-item label="指令分类" prop="insType">
        <el-select
          v-model="ruleForm.insType"
          placeholder="请选择指令分类"
          @change="changeInsType"
        >
          <el-option label="直接指令" value="直接指令"></el-option>
          <el-option label="间接指令" value="间接指令"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="关联指令" prop="assoIns">
        <el-select
          v-model="ruleForm.assoIns"
          placeholder="请选择关联指令"
          @change="changeAssoIns"
        >
          <el-option label="NS067" value="NS067"></el-option>
          <el-option label="NS068" value="NS068"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      ruleForm: {
        insType: '',
        assoIns: '',
      },
      rules: {
        insType: [{ required: true, message: '请选择指令分类', trigger: 'change' }],
        assoIns: [{ required: true, message: '请选择关联指令', trigger: 'change' }],
      },
    }
  },
  mounted() {
    this.ruleForm.insType = this.data.instructionId
    this.ruleForm.assoIns = this.data.assoIns
  },
  methods: {
    changeInsType(instructionId) {
      this.ruleForm.insType = instructionId
      this.data.instructionId = instructionId
    },
    changeAssoIns(assoIns) {
      this.ruleForm.assoIns = assoIns
      this.data.assoIns = assoIns
    },
  },
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 16px;
  font-weight: 600;
  font-family: '黑体';
  color: #202d40;
}
.title-desc {
  color: #898989;
  font-size: 14px;
  margin-bottom: 24px;
}
.demo-ruleForm {
  padding-right: 20px;
  .el-form-item {
    display: flex;
    flex-direction: column;
    ::v-deep .el-form-item__content {
      margin-left: 0 !important;
    }
  }
  ::v-deep .is-required {
    .el-form-item__label {
      &::before {
        content: '';
      }
      &::after {
        position: relative;
        left: 2px;
        top: 2px;
        content: '*';
        color: #f56c6c;
      }
    }
  }
  .el-select {
    width: 100%;
  }
}
</style>
