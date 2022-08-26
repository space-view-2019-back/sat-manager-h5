<template>
  <div class="condition-container">
    <el-cascader
      v-model="paramValue"
      :options="packageNameTree"
      placeholder="请选择/搜索参数"
      @change="changeParam"
      class="param-el-cascader"
      filterable
    ></el-cascader>
    <el-cascader
      v-model="categoryValue"
      :options="categoryOptions"
      @change="changeCategory"
      placeholder="请选择分类"
    ></el-cascader>
    <div class="rule-values">
      <el-input
        v-for="(_, index) in paramSize"
        :key="index"
        :placeholder="`请输入值${index + 1}`"
        @input="changeValue($event, index)"
        v-model="values[index]"
        clearable
      >
        <template slot="prepend">值{{ index + 1 }}</template>
      </el-input>
    </div>
    <div class="rule-times">
      <span>持续次数：</span>
      <el-input-number
        v-model="resendCount"
        controls-position="right"
        @change="changeResendCount"
        :min="1"
        :max="9999"
      ></el-input-number>
    </div>
    <div class="logic-text" v-if="!data.isLast">
      <span>{{ data.logic }}</span>
    </div>
    <div class="logic-btns" v-if="data.isLast">
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.id, 'and')"
      >
        且 (AND)
      </el-button>
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.id, 'or')"
      >
        或 (OR)
      </el-button>
      <el-button
        type="danger"
        plain
        class="logic-btns-del"
        size="mini"
        v-if="index !== 0"
        @click="delCondition(data.id)"
      >
        删除
      </el-button>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { conditionPromise } from './templateData.js'

export default {
  components: {},
  props: {
    data: Object,
    index: Number,
  },
  data() {
    return {
      paramValue: [],
      categoryValue: [],
      categoryOptions: [],
      values: null,
      categoryOptions: [],
      subCategoryOptions: [],
      paramSize: 0,
      /* 持续次数 */
      resendCount: 1,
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
    Object.keys(conditionPromise.info).forEach((e, index) => {
      let item = {
        label: e,
        value: e,
        children: [],
      }
      item.children = conditionPromise.info[e].map((e) => {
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
      this.values = this.data.form.values
      this.paramSize = this.data.form.paramSize
      this.resendCount = this.data.form.resendCount
    },
    /* 回显参数名级联框 */
    getPackageNameByParamCode(paramCode) {
      if (!paramCode || this.paramValue.length) return
      this.paramValue = []
      this.packageNameTree.find((e) => {
        let findParam = e.children.find((item) => {
          return item.value === paramCode
        })
        if (findParam) {
          this.paramValue.push(e.value, findParam.value)
          return true
        }
      })
    },
    /* 回显分类级联框和paramSize */
    getRuleType(ruleType) {
      if (!ruleType) return
      Object.values(conditionPromise.info).find((e) => {
        let findType = e.find((item) => {
          return item.code === ruleType
        })
        if (findType) {
          this.categoryValue.push(findType.type, findType.code)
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
      this.values = []
      let findItem = conditionPromise.info[value[0]].find((e) => {
        return e.code === value[1]
      })
      this.paramSize = findItem.paramSize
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
     * @param {*} id
     */
    delCondition(id) {
      this.$emit('delCondition', id)
    },
    /**
     * 添加条件
     * @param { String } id 条件id
     * @param { 'and'| 'or' } type
     */
    addCondition(id, logic) {
      let newCondition = {
        id: this.$fun.getSnowFlakeId(),
        type: 'condition',
        logic: '',
        isLast: true,
        form: {
          paramCode: '',
          ruleType: '',
          paramSize: 0,
          resendCount: 1,
          values: [],
        },
      }
      this.$emit('addCondition', id, newCondition, logic)
    },
    /**
     * 树结构数据中，往children中增加数据item
     * @param { Array } treeList  数组
     */
    filterEmptyChildren(treeList, item) {
      if (this.$arrayUtil.isEmpty(treeList)) {
        return treeList
      }
      for (let i = 0; i < treeList.length; i++) {
        if (treeList[i])
          if (this.isNotEmpty(treeList[i].children)) {
            this.filterEmptyChildren(treeList[i].children)
          }
      }
      return treeList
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
  .el-cascader {
    width: 100%;
  }
  .param-el-cascader {
    margin-bottom: 10px;
  }
  .el-select {
    width: 100%;
  }
  .rule-times {
    display: flex;
    align-items: center;
    margin-top: 10px;
    width: 100%;
    span {
      width: 74px;
      color: #444;
    }
    .el-input-number {
      flex: 1;
    }
  }
  .rule-values {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    width: 100%;
    .el-input:nth-child(n + 2) {
      margin-left: 10px;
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
