<template>
  <div class="condition-setting">
    <div class="title">触发条件</div>
    <div class="title-desc">
      触发器中的事件发生时，将会执行后续的操作，一条规则中只允许添加一个触发器。
    </div>
    <div class="times">
      <span class="times-label">持续次数</span>
      <el-input-number
        size="small"
        :min="1"
        :max="100"
        v-model="times"
        @change="changeTimes"
      />
    </div>
    <Branch
      :data="data"
      :ruleTypeMaps="ruleTypeMaps"
      :categoryOptions="categoryOptions"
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
        且
      </el-button>
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addRootBranch('or')"
      >
        或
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
        :loading="loading"
        @click="formulaPreview"
      >
        公式预览
      </el-button>
    </div>
  </div>
</template>

<script>
import Branch from '../configDrawer/Branch'
import _ from 'lodash'
import { mapState } from 'vuex'
import store from 'store/store'
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { createBranchCondition } from '../data/basicData'

export default {
  components: { Branch },
  props: {
    conditionData: Object,
    label: String,
  },
  data() {
    return {
      // data: {
      //   id: '',
      //   fakeId: '7133006584698900480',
      //   type: 'branch',
      //   form: null,
      //   logic: '',
      //   isLast: true,
      //   children: [
      //     {
      //       id: '',
      //       fakeId: '7133006584703094784',
      //       type: 'condition',
      //       form: {
      //         paramId: '',
      //         paramCode: '',
      //         ruleType: '',
      //         resendCount: 1,
      //         values: [],
      //       },
      //       logic: '',
      //       isLast: true,
      //     },
      //   ],
      // },
      data: {},
      times: 1,
      loading: false,
      ruleTypeMaps: {},
      categoryOptions: [],
    }
  },
  created() {
    if (this.conditionData.type === 'instruction') {
      /* 指令 */
      if (this.label === 'pre') {
        this.data = this.conditionData['preFormulaInfo']
        this.times = this.conditionData.preTimes
      } else if (this.label === 'post') {
        this.data = this.conditionData['postFormulaInfo']
        this.times = this.conditionData.postTimes
      }
    } else if (this.conditionData.type === 'group') {
      /* 条件 */
      this.data = this.conditionData['preFormulaInfo']
      this.times = this.conditionData.preTimes
    }
  },
  computed: {
    ...mapState({
      // flowMainData: (state) => state.flowManagement.flowMainData,
      // ruleTypeList: (state) => state.flowManagement.ruleTypeList,
    }),
    /* 是否可删除 */
    getDelAble() {
      return this.data?.children.length === 1 && this.data?.children[0].type === 'branch'
    },
  },
  watch: {
    // ruleTypeList: {
    //   handler: function (newValue) {
    //     if (newValue) {
    //       this.ruleTypeMaps = newValue
    //       let categoryOptions = []
    //       Object.keys(newValue).forEach((e, index) => {
    //         let item = {
    //           label: e,
    //           value: e,
    //           children: [],
    //         }
    //         item.children = newValue[e].map((e) => {
    //           return {
    //             value: e.code,
    //             label: e.desc,
    //           }
    //         })
    //         categoryOptions.push(item)
    //       })
    //       this.categoryOptions = categoryOptions
    //     }
    //   },
    //   immediate: true,
    // },
  },
  methods: {
    changeTimes(times) {
      if (this.conditionData.type === 'instruction') {
        /* 指令 */
        if (this.label === 'pre') {
          this.conditionData.preTimes = times
        } else if (this.label === 'post') {
          this.conditionData.postTimes = times
        }
      } else if (this.conditionData.type === 'group') {
        this.conditionData.preTimes = times
      }
    },
    /**
     * 删除根部括号（满足仅有一个children,且children为branch）
     */
    delRoot() {
      if (this.getDelAble) {
        this.data = this.data.children[0]
        // this.updateVuexData('formulaInfo', newBranchRoot)
      }
    },
    /**
     * 根部添加分支
     */
    addRootBranch(logic) {
      let oldData = _.cloneDeep(this.data)
      oldData.logic = logic
      oldData.isLast = false
      let newBranchRoot = createBranchCondition()
      let newBranch = createBranchCondition()
      newBranchRoot.children = []
      newBranchRoot.children.push(oldData, newBranch)
      this.data = newBranchRoot
      // this.updateVuexData('formulaInfo', newBranchRoot)
    },
    /**
     * 更新vuex中Behaviors的属性attribute, 属性值value
     */
    // updateVuexData(attribute, value) {
    //   let copyFlowMainData = _.cloneDeep(this.flowMainData)
    //   if (this.label === 'front') {
    //     Object.values(copyFlowMainData)[0][attribute] = value
    //   } else {
    //     Object.values(copyFlowMainData)[1][attribute] = value
    //   }
    //   store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    // },
    /**
     * 添加条件
     */
    addCondition(fakeId, content, logic) {
      this.addConditionAction(this.data.children, fakeId, content, logic)
    },
    /**
     * 添加条件行为
     */
    addConditionAction(tree, fakeId, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.fakeId === fakeId && item.type !== 'branch') {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.type === 'branch' && item.children?.length) {
          newItem = this.addConditionAction(item.children, fakeId, content, logic)
          if (newItem?.fakeId) {
            return true
          }
        }
      })
      return newItem
    },
    /**
     * 删除条件
     */
    delCondition(fakeId) {
      let newTree = this.filterData(this.data.children, fakeId)
      this.data.children = newTree
    },
    /**
     * 最外层添加分支，将上边已设条件括起来并添加一个分支
     */
    addBranch(fakeId, content, logic) {
      this.addBranchAction(this.data.children, fakeId, content, logic)
    },
    /**
     * 添加分支行为
     */
    addBranchAction(tree, fakeId, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.fakeId === fakeId) {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.children?.length) {
          newItem = this.addBranchAction(item.children, fakeId, content, logic)
          if (newItem?.fakeId) {
            return true
          }
        }
      })
      return newItem
    },
    /**
     * 删除分支
     */
    delBranch(fakeId) {
      let newTree = this.filterData(this.data.children, fakeId)
      this.data.children = newTree
    },
    /**
     * 过滤条件或分支
     */
    filterData(data, fakeId) {
      var newData = data.filter((item, index) => {
        if (item.fakeId !== fakeId) {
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
          item.children = this.filterData(item.children, fakeId)
        }
      })
      return newData
    },
    /**
     * 公式预览，如果是编辑状态，创建组件时执行一次
     */
    async formulaPreview() {
      if (this.conditionData.type === 'instruction') {
        /* 指令 */
        if (this.label === 'pre') {
          this.conditionData.preFormula = Math.random()
        } else if (this.label === 'post') {
          this.conditionData.postFormula = Math.random()
        }
      } else if (this.conditionData.type === 'group') {
        this.conditionData.preFormula = Math.random()
      }
      return
      this.loading = true
      try {
        let promise = await WatchRule.transToExp(this.data)
        if (promise.data.status) {
          let formulaStr = promise.data.info
          this.conditionData.formula = formulaStr
        }
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-setting {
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
  .times {
    display: flex;
    flex-direction: column;
    margin-bottom: 10px;
    .times-label {
      &::after {
        position: relative;
        content: '*';
        color: #f56c6c;
        left: 2px;
        top: 2px;
      }
    }

    .el-input-number {
      width: 100%;
    }
  }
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
