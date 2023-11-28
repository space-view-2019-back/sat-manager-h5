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
      <el-form-item label="规则类型" prop="ruleType">
        <el-select v-model="ruleForm.ruleType" placeholder="请选择规则类型">
          <el-option label="NS068..." value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="指令分类" prop="insClass">
        <el-select v-model="ruleForm.insClass" placeholder="请选择指令分类">
          <el-option label="NS068..." value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="规则名称" prop="ruleName">
        <el-input
          v-model="ruleForm.ruleName"
          placeholder="请输入规则名称"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="规则描述" prop="ruleDesc">
        <el-input
          type="textarea"
          :rows="2"
          v-model="ruleForm.ruleDesc"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="校对人员" prop="verify">
        <el-select v-model="ruleForm.verify" placeholder="请选择校对人员" multiple>
          <el-option label="王森" value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="审批人员" prop="apply">
        <el-select v-model="ruleForm.apply" placeholder="请选择审批人员" multiple>
          <el-option label="王森" value="1"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    mockData: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      ruleForm: {
        ruleType: '',
        insClass: '',
        ruleName: '',
        ruleDesc: '',
        verify: '',
        apply: '',
      },
      rules: {
        ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
        insClass: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
        ruleName: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
        verify: [{ required: true, message: '请选择校对人员', trigger: 'change' }],
        apply: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
      },
    }
  },
  created() {
    this.ruleForm = this.mockData.basicInfo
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
