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
      <el-form-item label="故障编号" prop="code">
        <el-input
          v-model="ruleForm.code"
          :disabled="true"
          placeholder="请输入故障编号"
          @input="change($event, 'code')"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障名称" prop="name">
        <el-input
          v-model="ruleForm.name"
          placeholder="请输入故障名称"
          @input="change($event, 'name')"
          :disabled="true"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障描述" prop="description">
        <el-input
          type="textarea"
          :rows="2"
          v-model="ruleForm.description"
          @input="change($event, 'description')"
          placeholder="请输入..."
          :disabled="true"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="故障等级" prop="presetLevel">
        <el-select
          v-model="ruleForm.presetLevel"
          @change="change($event, 'presetLevel')"
          placeholder="请选择故障等级"
          :disabled="true"
        >
          <el-option
            v-for="item in presetLevelOptions"
            :key="item.key"
            :label="item.label"
            :value="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="责任分系统" prop="mainSystem">
        <el-select
          v-model="ruleForm.mainSystem"
          @change="change($event, 'mainSystem')"
          placeholder="请选择责任分系统"
          :disabled="true"
        >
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
          v-model="relatedSystemArr"
          @change="changeRelatedSystem"
          placeholder="请选择相关分系统"
          :disabled="true"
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
        <el-select
          v-model="ruleForm.assoComponent"
          @change="change($event, 'assoComponent')"
          placeholder="请选择关联部件"
          :disabled="true"
        >
          <el-option label="部件XXX" value="1"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="校对人员" prop="verifyList">
        <el-select
          v-model="ruleForm.verifyList"
          placeholder="请选择校对人员"
          multiple
          filterable
          clearable
          @change="changeVerifyList"
          :disabled="true"
        >
          <el-option
            v-for="item in userList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="审批人员" prop="applyList">
        <el-select
          v-model="ruleForm.applyList"
          placeholder="请选择审批人员"
          multiple
          filterable
          clearable
          @change="changeApplyList"
          :disabled="true"
        >
          <el-option
            v-for="item in userList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  props: {
    preJudge: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      ruleForm: {
        code: '',
        name: '',
        description: '',
        /* 预设故障等级（1-灾难性故障 2-关键性故障 3-非主要故障 4-轻度故障） */
        presetLevel: '',
        /* 相关分系统 */
        relatedSystem: '',
        /* 责任分系统（数据间逗号隔开）String */
        mainSystem: '',
        assoComponent: '',
        verifyList: [],
        applyList: [],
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
        code: [{ required: true, message: '请输入故障编号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入故障名称', trigger: 'blur' }],
        presetLevel: [{ required: true, message: '请选择故障等级', trigger: 'change' }],
        mainSystem: [{ required: true, message: '请选择责任分系统', trigger: 'change' }],
        verifyList: [{ required: true, message: '请选择校对人员', trigger: 'change' }],
        applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
      },
    }
  },
  computed: {
    ...mapState({
      userList: (state) => state.faultManagement.userList,
      satellite: (state) => state.commonState.satellite,
    }),
  },
  watch: {
    satellite: {
      handler(newSat) {
        console.log(newSat)
        this.getSystemOptions(newSat?.systemConfig)
      },
      immediate: true,
    },
  },
  methods: {
    /**
     * 获取责任分系统和相关分系统可选值
     */
    getSystemOptions(value) {
      if (!value) return
      let systemConfig = JSON.parse(value)
      this.mainSystemOptions = systemConfig.mainSystem.map((e) => {
        return {
          key: e,
          label: e,
        }
      })
      this.relatedSystemOptions = systemConfig.relatedSystem.map((e) => {
        return {
          key: e,
          label: e,
        }
      })
    },
    changeRelatedSystem(value) {
      this.preJudge.errorInfo.relatedSystem = value?.join(',')
    },
    change(value, key) {
      this.preJudge.errorInfo[key] = value
    },
    changeVerifyList(value) {
      this.preJudge.verifyList = value
    },
    changeApplyList(value) {
      this.preJudge.applyList = value
    },
  },
  created() {
    Object.keys(this.ruleForm).forEach((key) => {
      if (key === 'verifyList') {
        this.ruleForm.verifyList = this.preJudge.verifyList
      } else if (key === 'applyList') {
        this.ruleForm.applyList = this.preJudge.applyList
      } else if (key === 'relatedSystem') {
        this.relatedSystemArr = this.preJudge.errorInfo.relatedSystem.split(',')
      } else if (this.preJudge.errorInfo.hasOwnProperty(key)) {
        this.ruleForm[key] = this.preJudge.errorInfo[key]
      }
    })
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
  ::v-deep .el-form-item__label {
    &::before {
      content: '*' !important;
      color: transparent !important;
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
