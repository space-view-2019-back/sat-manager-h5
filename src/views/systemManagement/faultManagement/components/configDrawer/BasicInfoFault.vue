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
      <el-form-item label="故障编号" prop="faultCode">
        <el-input
          v-model="ruleForm.faultCode"
          placeholder="请输入故障编号"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障名称" prop="faultName">
        <el-input
          v-model="ruleForm.faultName"
          placeholder="请输入故障名称"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障描述" prop="faultDesc">
        <el-input
          type="textarea"
          :rows="2"
          v-model="ruleForm.faultDesc"
          placeholder="请输入..."
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障等级" prop="presetLevel">
        <el-select v-model="ruleForm.presetLevel" placeholder="请选择故障等级">
          <el-option
            v-for="item in presetLevelOptions"
            :key="item.key"
            :label="item.label"
            :value="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="责任分系统" prop="mainSystem">
        <el-select v-model="ruleForm.mainSystem" placeholder="请选择责任分系统">
          <el-option
            v-for="item in mainSystemOptions"
            :key="item.key"
            :label="item.label"
            :value="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="相关分系统">
        <el-select
          multiple
          :value="relatedSystemArr"
          @change="changeRelatedSystem"
          placeholder="请选择相关分系统"
        >
          <el-option
            v-for="item in relatedSystemOptions"
            :key="item.key"
            :label="item.label"
            :value="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="关联部件" prop="assoComponent">
        <el-select v-model="ruleForm.assoComponent" placeholder="请选择关联部件">
          <el-option label="部件XXX" value="1"></el-option>
        </el-select>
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
        faultCode: '',
        faultName: '',
        faultDesc: '',
        /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
        presetLevel: '',
        /* 相关分系统 */
        relatedSystem: '',
        /* 责任分系统（数据间逗号隔开）String */
        mainSystem: '',
        assoComponent: '',
        verify: [],
        apply: [],
      },
      relatedSystemArr: [],
      /* 相关分系统可选 */
      relatedSystemOptions: [],
      mainSystemOptions: [],
      /* 故障等级可选 */
      presetLevelOptions: [
        {
          key: 1,
          label: '灾难性故障',
        },
        {
          key: 2,
          label: '关键性故障',
        },
        {
          key: 3,
          label: '非主要故障',
        },
        {
          key: 4,
          label: '轻度故障',
        },
      ],
      rules: {
        faultCode: [{ required: true, message: '请输入故障编号', trigger: 'blur' }],
        faultName: [{ required: true, message: '请输入故障名称', trigger: 'blur' }],
        presetLevel: [{ required: true, message: '请选择故障等级', trigger: 'change' }],
        mainSystem: [{ required: true, message: '请选择责任分系统', trigger: 'change' }],
        verify: [{ required: true, message: '请选择校对人员', trigger: 'change' }],
        apply: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
      },
    }
  },
  methods: {
    changeRelatedSystem(value) {
      this.relatedSystemArr = value
      this.ruleForm.relatedSystem = value?.join(',')
    },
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
