<template>
  <div class="condition-container">
    <el-form
      :model="formCondition"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item prop="paramValue">
        <el-cascader
          v-model="formCondition.paramValue"
          :options="packageNameTree"
          placeholder="请选择/搜索参数"
          @change="changeParam"
          filterable
        ></el-cascader>
      </el-form-item>
      <el-form-item prop="categoryValue">
        <el-cascader
          v-model="formCondition.categoryValue"
          :options="categoryOptions"
          @change="changeCategory"
          placeholder="请选择分类"
        ></el-cascader>
      </el-form-item>
      <div class="rule-values">
        <el-form-item
          v-for="(_, index) in formCondition.paramSize"
          :key="index"
          :prop="'values.' + index"
          :rules="{required: true, message: '值不能为空', trigger: 'blur'}"
        >
          <el-input @change="changeValue($event, index)" v-model="formCondition.values[index]">
            <template slot="prepend">值{{ index + 1 }}</template>
          </el-input>
        </el-form-item>
      </div>
      <el-form-item class="rule-times" prop="resendCount">
        <span>持续次数</span>
        <el-input-number
          v-model="formCondition.resendCount"
          controls-position="right"
          @change="changeResendCount"
          :min="1"
          :max="9999"
        ></el-input-number>
      </el-form-item>
    </el-form>
    <div class="logic-text" v-if="!data.isLast">
      <span>{{ data.logic }}</span>
    </div>
    <div class="logic-btns" v-if="data.isLast">
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.fakeId, 'and')"
      >
        且 (AND)
      </el-button>
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.fakeId, 'or')"
      >
        或 (OR)
      </el-button>
      <el-button
        type="danger"
        plain
        class="logic-btns-del"
        size="mini"
        v-if="index !== 0"
        @click="delCondition(data.fakeId)"
      >
        删除
      </el-button>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { conditionMaps, createCondition } from '../data/basicData'

export default {
  components: {},
  props: {
    data: Object,
    index: Number,
  },
  data() {
    return {
      formCondition: {
        paramValue: [],
        categoryValue: [],
        paramSize: 0,
        values: [],
        resendCount: 1
      },
      categoryOptions: [],
      subCategoryOptions: [],
      rules: {
        paramValue: [
          { required: true, message: '请选择参数', trigger: 'change' }
        ],
        categoryValue: [
          { required: true, message: '请选择分类', trigger: 'change' }
        ],
        resendCount: [
          { required: true, message: '不能为空', trigger: 'change' }
        ]
      }
    }
  },
  computed: {
    ...mapState({
      packageNameTree: (state) => state.flowManagement.packageNameTree,
    }),
  },
  watch: {
    /* 保证packageNameTree值加载完成之后，再回显 */
    packageNameTree: {
      handler: function (newValue) {
        if (newValue.length) {
          this.getPackageNameByParamCode(this.data.form.paramCode)
        }
      },
      deep: true,
      immediate: true,
    },
  },
  created() {
    Object.keys(conditionMaps.info).forEach((e, index) => {
      let item = {
        label: e,
        value: e,
        children: [],
      }
      item.children = conditionMaps.info[e].map((e) => {
        return {
          value: e.code,
          label: e.desc,
          paramSize: e.paramSize,
        }
      })
      this.$set(this.categoryOptions, index, item)
    })
    this.initForm()
  },
  methods: {
    initForm() {
      this.getRuleType(this.data.form.ruleType)
      this.formCondition.values = this.data.form.values
      this.formCondition.paramSize = this.data.form.paramSize
      this.formCondition.resendCount = this.data.form.resendCount
    },
    /* 回显参数名级联框 */
    getPackageNameByParamCode(paramCode) {
      if (!paramCode || this.formCondition.paramValue.length) return
      this.formCondition.paramValue = []
      this.packageNameTree.find((e) => {
        let findParam = e.children.find((item) => {
          return item.value === paramCode
        })
        if (findParam) {
          this.formCondition.paramValue.push(e.value, findParam.value)
          return true
        }
      })
    },
    /* 回显分类级联框和paramSize */
    getRuleType(ruleType) {
      if (!ruleType) return
      Object.values(conditionMaps.info).find((e) => {
        let findType = e.find((item) => {
          return item.code === ruleType
        })
        if (findType) {
          this.formCondition.categoryValue.push(findType.type, findType.code)
          return true
        }
      })
    },
    /**
     * 选择参数
     */
    changeParam(value) {
      this.data.form.paramCode = value[1]
    },
    /**
     * 选择分类
     */
    changeCategory(value) {
      this.formCondition.values = []
      let findItem = conditionMaps.info[value[0]].find((e) => {
        return e.code === value[1]
      })
      this.formCondition.paramSize = findItem.paramSize
      this.data.form.paramSize = findItem.paramSize
      this.data.form.ruleType = value[1]
      this.data.form.values = []
    },
    /**
     * 修改持续次数
     */
    changeResendCount(count) {
      this.data.form.resendCount = count
    },
    /**
     * 修改值
     */
    changeValue(e, index) {
      this.$set(this.data.form.values, index, e)
    },
    /**
     * 删除条件
     * @param { String } fakeId
     */
    delCondition(fakeId) {
      this.$emit('delCondition', fakeId)
    },
    /**
     * 添加条件
     * @param { String } fakeId 条件id
     * @param { 'and'| 'or' } type
     */
    addCondition(fakeId, logic) {
      this.$refs['formRef'].validate((valid) => {
        if (valid) {
          let newCondition = createCondition()
          this.$emit('addCondition', fakeId, newCondition, logic)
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
    width: calc(100% - 90px)
  }
  .rule-values {
    display: flex;
    justify-content: space-between;
    width: 100%;
    .el-form-item {
      width: 100%;
    }
    *:nth-child(n + 2) {
      margin-left: 10px;
    }
  }
  .rule-times {
    display: flex;
    margin-bottom: 6px !important;
    /deep/.el-form-item__content {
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
    left: 50%;
    bottom: -8px;
    width: 30px;
    background-color: #fff;
    text-align: center;
    color: #409eff;
    margin-left: -15px;
    height: 16px;
    line-height: 16px;
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    margin-top: 10px;
  }
}
</style>
