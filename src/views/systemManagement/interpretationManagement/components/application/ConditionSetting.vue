<template>
  <div class="condition-setting">
    <Branch
      :data="data"
      @addCondition="addCondition"
      @delCondition="delCondition"
      @addBranch="addBranch"
      @delBranch="delBranch"
      class="condition-setting-box"
    />
    <div class="logic-btns" v-if="data && data.isLast">
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addRootBranch('and')"
      >
        且 (AND)
      </el-button>
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addRootBranch('or')"
      >
        或 (OR)
      </el-button>
      <el-button
        type="danger"
        plain
        class="logic-btns-del"
        size="mini"
        v-if="getDelAble"
        @click="delRoot"
      >
        删除
      </el-button>
      <el-button
        type="primary"
        class="logic-btns-del"
        size="mini"
        @click="formulaPreview"
      >
        公式预览
      </el-button>
    </div>
  </div>
</template>

<script>
import Branch from './Branch.vue'
import _ from 'lodash'
import { mapState } from 'vuex'
import store from 'store/store'
import JudgeConfig from 'api/sat-basic/JudgeConfig'

export default {
  components: { Branch },
  props: {
    label: String,
  },
  data() {
    return {
      data: {},
    }
  },
  computed: {
    ...mapState({
      flowMainData: (state) => state.flowManagement.flowMainData,
      currentStep: (state) => state.flowManagement.currentStep,
    }),
    /* 是否可删除 */
    getDelAble() {
      return this.data?.children.length === 1 && this.data?.children[0].type === 'branch'
    },
  },
  watch: {
    flowMainData: {
      handler: function (newFlowMainData) {
        if (this.label === 'front') {
          this.data = Object.values(newFlowMainData)[0]['formulaInfo']
        } else if (this.label === 'back') {
          this.data = Object.values(newFlowMainData)[1]['formulaInfo']
        }
      },
      deep: true,
      immediate: true,
    },
  },
  mounted() {},
  beforeDestroy() {},
  methods: {
    /**
     * 删除根部括号（满足仅有一个children,且children为branch）
     */
    delRoot() {
      if (this.getDelAble) {
        let newBranchRoot = this.data.children[0]
        this.updateVuexData('formulaInfo', newBranchRoot)
      }
    },
    /**
     * 根部添加分支
     */
    addRootBranch(logic) {
      let copyData = _.cloneDeep(this.data)
      copyData.logic = logic
      copyData.isLast = false
      let newBranchRoot = this.createRandomConditionOrBranch('branch', false)
      let newBranch = this.createRandomConditionOrBranch('branch', true)
      newBranchRoot.children.push(copyData)
      newBranchRoot.children.push(newBranch)
      this.updateVuexData('formulaInfo', newBranchRoot)
    },
    /**
     * 更新vuex中Behaviors的属性attribute, 属性值value
     */
    updateVuexData(attribute, value) {
      let copyFlowMainData = _.cloneDeep(this.flowMainData)
      if (this.label === 'front') {
        Object.values(copyFlowMainData)[0][attribute] = value
      } else {
        Object.values(copyFlowMainData)[1][attribute] = value
      }
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    },
    /**
     * 添加条件
     */
    addCondition(id, content, logic) {
      this.addConditionAction(this.data.children, id, content, logic)
    },
    /**
     * 添加条件行为
     */
    addConditionAction(tree, id, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.id === id && item.type !== 'branch') {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.type === 'branch' && item.children?.length) {
          newItem = this.addConditionAction(item.children, id, content, logic)
          if (newItem?.id) {
            return true
          }
        }
      })
      return newItem
    },
    /**
     * 删除条件
     */
    delCondition(id) {
      let newTree = this.filterData(this.data.children, id)
      this.data.children = newTree
      console.log(newTree)
    },
    /**
     * 最外层添加分支，将上边已设条件括起来并添加一个分支
     */
    addBranch(id, content, logic) {
      this.addBranchAction(this.data.children, id, content, logic)
    },
    /**
     * 添加分支行为
     */
    addBranchAction(tree, id, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.id === id) {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.children?.length) {
          newItem = this.addBranchAction(item.children, id, content, logic)
          if (newItem?.id) {
            return true
          }
        }
      })
      return newItem
    },
    /**
     * 删除分支
     */
    delBranch(id) {
      let newTree = this.filterData(this.data.children, id)
      this.data.children = newTree
    },
    /**
     * 过滤条件或分支
     */
    filterData(data, id) {
      var newData = data.filter((item, index) => {
        if (item.id !== id) {
          return true
        } else {
          //找到要删除的item,item必须大于0才允许删除
          if (index > 0) {
            data[index - 1]['logic'] = ''
            data[index - 1]['isLast'] = true
          } else {
            return true
          }
        }
      })
      newData.forEach((item) => {
        if (item.children) {
          item.children = this.filterData(item.children, id)
        }
      })
      return newData
    },
    /**
     * 创建随机条件或分支
     * @param { 'condition' | 'branch' } type
     */
    createRandomConditionOrBranch(type, hasChild) {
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
      if (type === 'condition') {
        return newCondition
      } else {
        return {
          id: this.$fun.getSnowFlakeId(),
          type,
          form: null,
          logic: '',
          isLast: true,
          children: hasChild ? [newCondition] : [],
        }
      }
    },
    /**
     * 公式预览，如果是编辑状态，创建组件时执行一次
     */
    async formulaPreview() {
      let promise = await JudgeConfig.transToExp(this.data)
      if (promise.data.status) {
        let formulaStr = promise.data.info
        if (this.label === 'front') {
          store.commit('flowManagement/SET_FRONT_FORMULA_DESC', formulaStr)
        } else {
          store.commit('flowManagement/SET_BACK_FORMULA_DESC', formulaStr)
        }
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-setting {
  &-box {
    padding: 10px 10px 0;
    border: 1px solid #ccc;
  }
  .logic-btns {
    margin-top: 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
