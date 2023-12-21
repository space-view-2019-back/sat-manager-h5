<template>
  <div
    class="condition-container"
    :style="{ marginBottom: data.isLast ? '10px' : '24px' }"
  >
    <el-form :model="formCondition" :rules="rules" ref="formRef">
      <el-form-item prop="paramValue">
        <el-cascader
          popper-class="def-el-cascader"
          size="small"
          v-model="formCondition.paramValue"
          :options="packageNameTree"
          placeholder="请选择/搜索参数"
          filterable
          :disabled="true"
          clearable
        ></el-cascader>
      </el-form-item>
      <el-form-item prop="categoryValue">
        <el-cascader
          popper-class="def-el-cascader"
          v-model="formCondition.categoryValue"
          size="small"
          :options="categoryOptions"
          placeholder="请选择分类"
          :disabled="true"
          clearable
        ></el-cascader>
      </el-form-item>
      <div class="rule-values">
        <el-form-item
          v-for="(item, index) in formCondition.components"
          :key="item.label"
          :prop="'values.' + index"
          :label="item.label"
          :rules="getRule(item.component)"
        >
          <el-switch
            v-if="item.component === 'switch'"
            v-model="formCondition.values[index]"
            :disabled="true"
          ></el-switch>
          <el-input
            size="small"
            :placeholder="item.placeholder"
            v-if="item.component === 'input'"
            v-model="formCondition.values[index]"
            :readonly="readonly"
            :disabled="true"
            clearable
          ></el-input>
          <el-select
            popper-class="def-el-select"
            :placeholder="item.placeholder"
            size="small"
            v-if="item.component === 'select'"
            v-model="formCondition.values[index]"
            :disabled="true"
            multiple
            clearable
          >
            <el-option
              v-for="item in procDescOptions"
              :key="item.key"
              :label="item.label"
              :value="item.key"
            ></el-option>
          </el-select>
        </el-form-item>
      </div>
    </el-form>
    <div class="logic-text" v-if="!data.isLast">
      <div class="logic-text-line"></div>
      <span>{{ data.logic === 'or' ? '或' : '且' }}</span>
      <div class="logic-text-line"></div>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import { createCondition } from '../data/basicData'

export default {
  props: {
    data: Object,
    index: Number,
  },
  data() {
    return {
      formCondition: {
        paramValue: [],
        categoryValue: [],
        components: [],
        values: [],
      },
      procDescOptions: [],
      rules: {
        paramValue: [{ required: true, message: '请选择参数', trigger: 'change' }],
        categoryValue: [{ required: true, message: '请选择分类', trigger: 'change' }],
        // resendCount: [{ required: true, message: '不能为空', trigger: 'change' }],
      },
    }
  },
  computed: {
    ...mapState({
      packageNameTree: (state) => state.faultManagement.packageNameTree,
      ruleTypeList: (state) => state.faultManagement.ruleTypeList,
      categoryOptions: (state) => state.faultManagement.categoryOptions,
      readonly: (state) => state.faultManagement.readonly,
    }),
    getRule() {
      const validatorNumber = (_, value, callback) => {
        if (!value) return callback(new Error('请输入数字'))
        if (!Number(value)) return callback(new Error('请输入正确的数字值'))
        // let reg = /^(([1-9]{1}\d*)|(0{1}))(\.\d{0,2})$/g; //小数限制0-2位
        let reg = /((^[1-9]\d*)|^0)(\.\d{1,}){0,1}$/
        if (!reg.test(value)) return callback(new Error('请输入正确的数字值'))
        callback()
      }
      return (component) => {
        switch (component) {
          case 'input':
            return [{ required: true, validator: validatorNumber, trigger: 'blur' }]
          default:
            return [{ required: true, message: '不能为空' }]
        }
      }
    },
  },
  watch: {
    /* 保证packageNameTree值加载完成之后，再回显 */
    packageNameTree: {
      handler: function (newValue) {
        if (!!newValue?.length) {
          this.getPackageNameByParamCode(this.data.form.paramCode)
        }
      },
      immediate: true,
    },
    ruleTypeList: {
      handler: function (newValue) {
        if (newValue) {
          this.initForm()
        }
      },
      immediate: true,
    },
  },
  methods: {
    initForm() {
      let code = this.getRuleType(this.data.form.ruleType)
      if (code === 'at' || code === 'notIn') {
        this.formCondition.values = [cloneDeep(this.data.form.values)]
      } else {
        this.formCondition.values = cloneDeep(this.data.form.values)
      }
      this.formCondition.values.forEach((e, index) => {
        if (e === 'true') {
          this.formCondition.values[index] = true
        } else if (e === 'false') {
          this.formCondition.values[index] = false
        }
      })
      // this.formCondition.resendCount = this.data.form.resendCount || 1
    },
    /* 回显分类级联框 */
    getRuleType(ruleType) {
      if (!ruleType) return
      this.formCondition.categoryValue = []
      let findType = null
      Object.values(this.ruleTypeList).find((e) => {
        findType = e.find((item) => {
          return item.code === ruleType
        })
        if (findType) {
          this.formCondition.categoryValue.push(findType.type, findType.code)
          this.formCondition.components = findType.components
          return true
        }
      })
      return findType?.code
    },
    /* 回显参数名级联框 */
    getPackageNameByParamCode(paramCode) {
      if (!paramCode || this.formCondition.paramValue.length) return
      this.formCondition.paramValue = []
      this.packageNameTree.find((e) => {
        let findParam = e.children.find((item) => {
          let value = item.value.split('*')[0]
          return value === paramCode
        })
        if (findParam) {
          /* 回显级联 */
          this.formCondition.paramValue.push(e.value, findParam.value)
          /* 如果values是可选值，回显procDescOptions */
          if (findParam.value.includes('|')) {
            let procDesc = findParam.value.split('*')[2]
            let procDescOptions = procDesc.split('|').map((e) => {
              let [key, label] = e.split('-')
              return { key, label }
            })
            this.procDescOptions = procDescOptions
          }
          return true
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.condition-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 10px;
  border: 1px dashed #ddd;
  margin-bottom: 10px;
  padding: 10px;
  position: relative;
  .el-form {
    width: 100%;
    .el-form-item {
      margin-bottom: 20px;
    }
  }
  .el-cascader {
    width: 100%;
  }
  .el-select {
    width: 100%;
  }
  .el-input-number {
    width: calc(100% - 90px);
  }
  .rule-values {
    display: flex;
    justify-content: space-around;
    width: 100%;
    .el-form-item {
      width: 100%;
      display: flex;
    }
    ::v-deep .el-form-item__content {
      width: 100% !important;
    }
    ::v-deep .el-form-item__label {
      white-space: nowrap;
    }
    *:nth-child(n + 2) {
      margin-left: 10px;
    }
  }
  .rule-times {
    display: flex;
    margin-bottom: 6px !important;
    ::v-deep .el-form-item__content {
      display: flex;
      align-items: center;
      width: 100%;
      span {
        width: 74px;
        color: #444;
      }
      .el-input-number {
        flex: 1;
      }
    }
  }

  .logic-text {
    display: inline-block;
    position: absolute;
    display: flex;
    align-items: center;
    width: 100%;
    bottom: -20px;
    text-align: center;
    color: #409eff;
    height: 16px;
    line-height: 16px;
    .logic-text-line {
      flex: 1;
      height: 1px;
      background-color: #ced1d8;
      &:first-child {
        margin-right: 20px;
      }
      &:last-child {
        margin-left: 20px;
      }
    }
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    margin-top: 10px;
  }
}
</style>
