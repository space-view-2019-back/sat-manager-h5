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
      <el-form-item label="规则参数" prop="typeId">
        <el-cascader
          style="width: 100%"
          popper-class="def-el-cascader"
          size="small"
          v-model="ruleForm.typeId"
          :options="packageNameTree"
          placeholder="请选择/搜索参数"
          @change="changeParam"
          filterable
          :disabled="readonly"
          clearable
        ></el-cascader>
      </el-form-item>
      <el-form-item label="规则名称" prop="ruleTitle">
        <el-input
          v-model="ruleForm.ruleTitle"
          placeholder="请输入规则名称"
          clearable
          @input="change($event, 'ruleTitle')"
          :readonly="readonly"
        ></el-input>
      </el-form-item>
      <el-form-item label="规则描述" prop="ruleDesc">
        <el-input
          type="textarea"
          :rows="2"
          v-model="ruleForm.ruleDesc"
          @input="change($event, 'ruleDesc')"
          :readonly="readonly"
          clearable
        ></el-input>
      </el-form-item>
      <el-form-item label="关联部件" prop="unitId">
        <el-cascader
          style="width: 100%"
          popper-class="def-el-cascader"
          v-model="ruleForm.unitId"
          size="small"
          :options="unitIdOptions"
          placeholder="请选择关联部件"
          @change="changeCascader"
          :disabled="readonly"
          clearable
        ></el-cascader>
      </el-form-item>
      <el-form-item label="校对人员" prop="verifyList">
        <el-select
          v-model="ruleForm.verifyList"
          placeholder="请选择校对人员"
          multiple
          filterable
          :disabled="readonly"
          @change="change($event, 'verifyList')"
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
          :disabled="readonly"
          @change="change($event, 'applyList')"
        >
          <el-option
            v-for="item in userList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="校审日志" v-if="preJudge.showLogList">
        <VerifyApplyLogs />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import VerifyApplyLogs from './VerifyApplyLogs'

export default {
  components: {
    VerifyApplyLogs,
  },
  props: {
    preJudge: {
      type: Object,
      default: () => {
        return {}
      },
    },
    unitIdOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {
      ruleForm: {
        typeId: [],
        ruleTitle: '',
        ruleDesc: '',
        unitId: [],
        verifyList: [],
        applyList: [],
      },
      rules: {
        typeId: [{ required: true, message: '请选择规则参数', trigger: 'change' }],
        ruleTitle: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
        verifyList: [{ required: true, message: '请选择校对人员', trigger: 'change' }],
        applyList: [{ required: true, message: '请选择审批人员', trigger: 'change' }],
      },
    }
  },
  computed: {
    ...mapState({
      packageNameTree: (state) => state.faultManagement.packageNameTree,
      userList: (state) => state.faultManagement.userList,
      readonly: (state) => state.faultManagement.readonly,
    }),
  },
  created() {
    Object.keys(this.ruleForm).forEach((key) => {
      if (key === 'typeId') {
        this.ruleForm[key] = this.getTypeIdsByTypeId(this.preJudge[key])
      } else if (key === 'unitId' && this.unitIdOptions.length > 0) {
        // 如果unitIdOptions为[]，等unitIdOptions加载完之后回显
        this.ruleForm['unitId'] = this.getUnitIdsByUnitId(
          this.unitIdOptions,
          this.preJudge['unitId']
        )
      } else {
        this.ruleForm[key] = this.preJudge[key]
      }
    })
  },
  watch: {
    unitIdOptions(val) {
      // 回显 unitId
      this.ruleForm['unitId'] = this.getUnitIdsByUnitId(val, this.preJudge['unitId'])
    },
  },
  methods: {
    /**
     * 级联回显
     */
    getUnitIdsByUnitId(treeData, id) {
      if (!id) return []
      function findParentIdsById(tree, targetId, parentIds = []) {
        for (const node of tree) {
          const currentIds = [...parentIds, node.id]

          if (node.id === targetId) {
            return currentIds
          }

          if (node.children && node.children.length > 0) {
            const result = findParentIdsById(node.children, targetId, currentIds)
            if (result) {
              return result
            }
          }
        }
        return []
      }
      return findParentIdsById(treeData, id)
    },

    /**
     * 根据typeId获取级联typeId
     */
    getTypeIdsByTypeId(typeId) {
      let typeIds = []
      if (typeId) {
        this.packageNameTree.find((list) => {
          return list.children.find((e) => {
            if (e.value.includes(typeId)) {
              typeIds = [list.value, e.value]
              return true
            }
          })
        })
      }
      return typeIds
    },
    /**
     * 选择参数
     */
    changeParam(value) {
      /* 如果清空选择参数 */
      if (value.length === 0) {
        this.preJudge.typeId = ''
        return
      }
      this.preJudge.typeId = value[1].split('*')[1]
    },
    /**
     * 修改关联部件
     */
    changeCascader(value) {
      /* 如果清空选择参数 */
      if (value.length === 0) {
        this.preJudge.unitId = ''
        return
      }
      this.preJudge.unitId = value[value.length - 1]
      console.log(this.preJudge.unitId)
    },
    change(value, key) {
      this.preJudge[key] = value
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
