<template>
  <div class="condition-setting">
    <div class="title">触发条件</div>
    <div class="title-desc">
      触发器中的事件发生时，将会执行后续的操作，一条规则中只允许添加一个触发器。
    </div>
    <div class="trigger-time">
      <div class="trigger-time-label">
        <span>触发时机</span>
        <el-tooltip
          effect="light"
          placement="right-end"
          popper-class="trigger-time-popper"
        >
          <div slot="content">
            <h4 class="title">说明</h4>
            <p>触发公式：NS001＞2.8V</p>
            <p>①当”触发时机“为“满足”时</p>
            <p>假设：NS001＞2.8V且持续次数为5次</p>
            <p>结果：不执行操作</p>
            <p>②当”触发时机“为“不满足”时</p>
            <p>假设：NS001≤2.8V且持续次数为5次</p>
            <p>结果：执行操作</p>
          </div>
          <svg class="icon svg-icon" aria-hidden="true">
            <use xlink:href="#iconquestion-circle"></use>
          </svg>
        </el-tooltip>
        <span class="is-required-icon">*</span>
      </div>
      <el-select v-model="formulaResult" size="small" @change="changeFormulaResult">
        <el-option label="满足" :value="true"></el-option>
        <el-option label="不满足" :value="false"></el-option>
      </el-select>
    </div>
    <div class="times">
      <span class="times-label">持续次数</span>
      <el-input-number
        size="small"
        :min="1"
        :max="100"
        v-model="times"
        @change="changeTimes"
        :disabled="readonly"
      />
    </div>
    <Branch
      ref="rootBranch"
      :data="data"
      :categoryOptions="categoryOptions"
      @addCondition="addCondition"
      @delCondition="delCondition"
      @addBranch="addBranch"
      @delBranch="delBranch"
      class="condition-setting-box"
    />
    <div class="logic-btns" v-if="data && data.isLast && !readonly">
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
      <!-- <el-button
        type="primary"
        class="logic-btns-del"
        size="mini"
        :loading="loading"
        @click="formulaPreview"
      >
        公式预览
      </el-button> -->
    </div>
  </div>
</template>

<script>
import Branch from './Branch'
import _ from 'lodash'
import { mapState } from 'vuex'
import store from 'store/store'
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { createBranchCondition } from '../data/basicData'

export default {
  components: { Branch },
  props: {
    judge: {
      type: Object,
      default: () => {
        return {}
      },
    },
    label: {
      type: String,
    },
  },
  data() {
    return {
      data: {
        // id: '',
        // fakeId: '7133006584698900480',
        // type: 'branch',
        // form: null,
        // logic: '',
        // isLast: true,
        // children: [
        //   {
        //     id: '',
        //     fakeId: '7133006584703094784',
        //     type: 'condition',
        //     form: {
        //       paramId: '',
        //       paramCode: '',
        //       ruleType: '',
        //       values: [],
        //     },
        //     logic: '',
        //     isLast: true,
        //   },
        // ],
      },
      formulaResult: true,
      times: 1,
      loading: false,
      // ruleTypeMaps: {},
      categoryOptions: [],
    }
  },
  created() {
    this.data = this.judge.formulaInfo
    this.times = this.judge.validCount
    this.formulaResult = this.judge.formulaResult
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
      drawerVisible: (state) => state.faultManagement.drawerVisible,
      readonly: (state) => state.faultManagement.readonly,
    }),
    /* 是否可删除 */
    getDelAble() {
      return this.data?.children.length === 1 && this.data?.children[0].type === 'branch'
    },
  },
  watch: {},
  methods: {
    changeTimes(times) {
      this.judge.validCount = times
    },
    changeFormulaResult(formulaResult) {
      this.judge.formulaResult = formulaResult
    },
    /**
     * 删除根部括号（满足仅有一个children,且children为branch）
     */
    delRoot() {
      if (this.getDelAble) {
        this.data = this.data.children[0]
        this.judge.formulaInfo = this.data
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
      this.judge.formulaInfo = newBranchRoot
      // this.updateVuexData('formulaInfo', newBranchRoot)
    },
    /**
     * 更新vuex中Behaviors的属性attribute, 属性值value
     */
    updateVuexData(attribute, value) {
      let copyFlowMainData = _.cloneDeep(this.flowMainData)
      if (this.label === 'pre') {
        Object.values(copyFlowMainData)[0][attribute] = value
      } else {
        Object.values(copyFlowMainData)[1][attribute] = value
      }
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    },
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
      if (this.readonly) return
      const { formulaInfo, typeId } = this.judge
      const findTypeId = this.validFormulaInfo(formulaInfo, typeId)
      if (!findTypeId) return
      let promise = await WatchRule.transToExp(formulaInfo)
      if (promise.data.status) {
        let formulaStr = promise.data.info
        this.judge.formula = formulaStr
      }
    },
    /**
     * 验证公式是否包含
     */
    validFormulaInfo(formulaInfo, typeId) {
      // 故障预案201 和指令规则21-42 先不校验 #临时修改
      if ([201, 21, 22, 31, 32, 41, 42].includes(this.judge.type)) {
        return true
      } else if (!typeId) {
        this.$message.error('公式生成失败，请先设置规则参数')
        return
      }
      /*********************/

      let findTypeId = false
      function check(array) {
        if (findTypeId) return true
        for (let i = 0; i < array.length; i++) {
          const element = array[i]
          if (element.type === 'branch') {
            check(element.children)
          } else if (element.type === 'condition' && element.form.paramId === typeId) {
            findTypeId = true
            break
          }
        }
      }
      check(formulaInfo.children)
      if (!findTypeId) {
        this.$message.error('公式生成失败，规则参数未包含在表单中')
      }
      return findTypeId
    },
  },
  beforeDestroy() {
    console.log(this.$refs.rootBranch)
    this.timer && clearTimeout(this.timer)
    this.timer = setTimeout(async () => {
      if (this.drawerVisible) {
        await this.formulaPreview()
      }
    }, 500)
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
  .trigger-time,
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
  .trigger-time-label {
    display: flex;
    .svg-icon {
      margin: 0 4px;
      color: #409eff;
      cursor: pointer;
    }
    .is-required-icon {
      color: #f56c6c;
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
<style lang="scss">
.trigger-time-popper {
  &.is-light {
    border: none !important;
    box-shadow: 0 0 2px rgba(0, 0, 0, 0.3) !important;
    color: #606266;
    line-height: 1.5;
    .title {
      font-size: 14px;
      margin-bottom: 4px;
      color: #303133 !important;
    }
    .popper__arrow {
      border-right-color: #f00 !important;
    }
  }
}
</style>
