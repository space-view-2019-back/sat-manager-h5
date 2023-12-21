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
        <el-select
          v-model="ruleForm.ruleType"
          placeholder="请选择规则类型"
          @change="changeRuleType"
          :disabled="true"
        >
          <el-option label="公有" value="public"></el-option>
          <el-option label="私有" value="private"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="指令分类" prop="insClass">
        <el-select
          v-model="ruleForm.insClass"
          placeholder="请选择指令分类"
          @change="changeInsClass"
          :disabled="true"
        >
          <el-option label="间接指令" :value="21"></el-option>
          <el-option label="程控指令块" :value="31"></el-option>
          <el-option label="程控数据块" :value="41"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="关联指令" prop="typeId" v-if="ruleForm.ruleType === 'private'">
        <el-cascader
          style="width: 100%"
          placeholder="请选择或搜索指令"
          :options="getInsOptions"
          :props="{
            value: 'id',
          }"
          v-model="ruleForm.typeId"
          filterable
          @change="changeTypeId"
          :disabled="true"
        ></el-cascader>
      </el-form-item>
      <el-form-item label="规则名称" prop="ruleTitle">
        <el-input
          v-model="ruleForm.ruleTitle"
          placeholder="请输入规则名称"
          clearable
          @input="change($event, 'ruleTitle')"
          :disabled="true"
        ></el-input>
      </el-form-item>
      <el-form-item label="规则描述" prop="ruleDesc">
        <el-input
          type="textarea"
          :rows="2"
          v-model="ruleForm.ruleDesc"
          clearable
          @input="change($event, 'ruleDesc')"
          :disabled="true"
        ></el-input>
      </el-form-item>
      <el-form-item label="校对人员" prop="verifyList">
        <el-select
          v-model="ruleForm.verifyList"
          placeholder="请选择校对人员"
          multiple
          filterable
          clearable
          @change="change($event, 'verifyList')"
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
          @change="change($event, 'applyList')"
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
import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'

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
        ruleType: 'public',
        insClass: 21,
        typeId: [],
        ruleTitle: '',
        ruleDesc: '',
        verifyList: [],
        applyList: [],
      },
      rules: {
        ruleType: [{ required: true, message: '请选择规则类型', trigger: 'change' }],
        insClass: [{ required: true, message: '请选择指令类型', trigger: 'change' }],
        typeId: [{ required: true, message: '请选择指令', trigger: 'change' }],
        ruleTitle: [{ required: true, message: '请输入则名称', trigger: 'blur' }],
        verifyList: [{ required: true, message: '请选择校对人员', trigger: 'change' }],
        applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
      },
    }
  },
  created() {
    this.initForm()
  },
  computed: {
    ...mapState({
      flowMainData: (state) => state.faultManagement.flowMainData,
      userList: (state) => state.faultManagement.userList,
      insTypeInsListMap: (state) => state.faultManagement.insTypeInsListMap,
    }),
    getInsOptions() {
      let insOptions = []
      let targetType
      if (this.ruleForm.insClass === 21) {
        targetType = 2
      } else if (this.ruleForm.insClass === 31) {
        targetType = 3
      } else if (this.ruleForm.insClass === 41) {
        targetType = 4
      }
      if (this.ruleForm.ruleType === 'private') {
        Object.keys(this.insTypeInsListMap || {}).forEach((key) => {
          let children = this.insTypeInsListMap[key].filter((e) => {
            if (e.code && e.name && e.type === targetType) {
              e.label = `${e.code}_${e.name}`
              return true
            }
          })
          if (children.length > 0) {
            insOptions.push({
              label: key,
              id: key,
              children,
            })
          }
        })
      }
      return insOptions
    },
  },
  methods: {
    initForm() {
      if (this.preJudge.type === 51) {
        // 指令私有前后判
        this.ruleForm.ruleType = 'private'
      } else {
        // 公共
        this.ruleForm.ruleType = 'public'
        this.ruleForm.insClass = this.preJudge.type
      }
      this.ruleForm.typeId = this.getTypeIds(this.preJudge.typeId)
      this.ruleForm.ruleTitle = this.preJudge.ruleTitle
      this.ruleForm.ruleDesc = this.preJudge.ruleDesc
      this.ruleForm.verifyList = this.preJudge.verifyList
      this.ruleForm.applyList = this.preJudge.applyList
    },
    // 根据id寻找级联ids
    getTypeIds(typeId) {
      let ids = []
      if (typeId) {
        Object.values(this.insTypeInsListMap).find((list) => {
          return list.find((e) => {
            if (e.id === typeId && e.code) {
              ids.push(e.code[0], e.id)
              return e.code
            }
          })
        })
      }
      return ids
    },
    change(value, key) {
      this.preJudge[key] = value
    },
    changeTypeId(ids) {
      let id = ''
      if (ids.length > 0) {
        id = ids[ids.length - 1]
      }
      this.preJudge.typeId = id
    },
    // 修改规则类型
    changeRuleType(ruleType) {
      if (ruleType === 'public') {
        this.changeType()
      } else if (ruleType === 'private') {
        this.changeType()
        // 过滤私有指令
        console.log(this.ruleForm.insClass)
      }
    },
    // 修改指令类型
    changeInsClass(insClass) {
      if (this.ruleForm.ruleType === 'public') {
        this.changeType()
      } else if (this.ruleForm.ruleType === 'private') {
        // 过滤私有指令
        console.log(insClass)
      }
    },
    changeType() {
      let type
      if (this.ruleForm.ruleType === 'private') {
        type = 51
      } else {
        type = this.ruleForm.insClass
      }
      let copyFlowMainData = cloneDeep(this.flowMainData)
      Object.values(copyFlowMainData).forEach((e, index) => {
        copyFlowMainData[type + index] = e
        delete copyFlowMainData[e.type]
        copyFlowMainData[type + index]['type'] = type + index
      })
      store.commit('faultManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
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
