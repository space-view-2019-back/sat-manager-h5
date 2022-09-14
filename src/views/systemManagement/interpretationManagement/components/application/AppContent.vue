<template>
  <div class="app-container">
    <div class="app-container-steps">
      <el-steps :active="currentStep">
        <el-step v-for="(item, index) in currentStepsOptions" :key="index">
          <template #icon>
            <el-button
              type="primary"
              round
              @click="jumpStep(index)"
              :class="{ isActive: index === currentStep-1 }"
            >
              <span class="app-container-steps-serial">{{ index + 1 }}</span>
              <span>{{ item }}</span>
            </el-button>
          </template>
        </el-step>
      </el-steps>
    </div>
    <div class="app-container-content">
      <!-- 选择分类 -->
      <ChooseCategory
        v-show="currentStep === 1"
        :flowMainData="flowMainData"
        :loading="loading"
        :packageNameBParamsMap="packageNameBParamsMap"
      />
      <!-- 条件设置 -->
      <ConditionSetting
        :key="1"
        label="front"
        v-if="currentStep === 2"
        :conditionData="getFrontFlowMainData"
      />
      <!-- 设置规则 -->
      <RuleSetting
        :key="2"
        :userOptions="userOptions"
        :ruleData="getFrontFlowMainData"
        v-if="currentStep === 3"
      />
      <!-- 后判条件设置 -->
      <ConditionSetting
        :key="3"
        label="back"
        v-if="currentStep === 4"
        :conditionData="getBackFlowMainData"
      />
      <!-- 后判设置规则 -->
      <RuleSetting
        :key="4"
        :userOptions="userOptions"
        :ruleData="getBackFlowMainData"
        v-if="currentStep === 5"
      />
    </div>
    <div class="app-container-footer">
      <el-button @click="cancelForm">取 消</el-button>
      <div class="flex-center">
        <el-button @click="forwardStep(false, currentStep)" v-show="currentStep > 1">
          上一步
        </el-button>
        <el-button
          @click="forwardStep(true, currentStep)"
          :loading="formulaLoading"
          v-show="currentStep < currentStepsOptions.length"
          type="primary"
        >
          下一步
        </el-button>
        <el-button
          type="primary"
          @click="saveFlow"
          v-if="currentStep === currentStepsOptions.length"
          plain
        >
          保存
        </el-button>
        <el-button
          type="primary"
          @click="handleConfirm"
          :loading="submitLoading"
          v-if="currentStep === currentStepsOptions.length"
        >
          {{ submitLoading ? '提交中 ...' : '提 交' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import ChooseCategory from './ChooseCategory.vue'
import ConditionSetting from './ConditionSetting.vue'
import RuleSetting from './RuleSetting.vue'
import { mapState } from 'vuex'
import store from 'store/store'
import watchRule from 'api/sat-basic/watchRule'

export default {
  components: { ChooseCategory, ConditionSetting, RuleSetting },
  props: {
    flowMainData: {
      type: Object,
    },
    submitLoading: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      stepsOptions: {
        instructionSteps: ['选择分类', '前判条件', '前判处置', '后判条件', '后判处置'],
        interpretationSteps: ['选择分类', '条件设置', '设置规则'],
      },
      currentStepsOptions: [],
      formulaLoading: false,
      packageNameBParamsMap: {},
      isInvalid: false,
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      currentStep: (state) => state.flowManagement.currentStep,
      cardCount: (state) => state.flowManagement.cardCount,
      cacheSatelliteId: (state) => state.flowManagement.cacheSatelliteId,
      satIdPackageNameBParamsMaps: (state) =>
        state.flowManagement.satIdPackageNameBParamsMaps,
      insTypeInsListMap: (state) => state.flowManagement.insTypeInsListMap,
      codeParamSizeMaps: (state) => state.flowManagement.codeParamSizeMaps,
      userOptions: (state) => state.flowManagement.userOptions,
    }),
    getFrontFlowMainData() {
      return Object.values(this.flowMainData)[0]
    },
    getBackFlowMainData() {
      return Object.values(this.flowMainData)[1]
    },
  },
  watch: {
    cardCount: {
      handler: function (newValue) {
        if (newValue === 5) {
          /* 指令判读 */
          this.currentStepsOptions = this.stepsOptions.instructionSteps
        } else {
          /* 卫星健康判读 */
          this.currentStepsOptions = this.stepsOptions.interpretationSteps
        }
      },
      immediate: true,
    },
    satellite: {
      async handler(newSat) {
        let satelliteId = newSat?.id
        if (!satelliteId) return
        this.loading = true
        try {
          await this.queryAuthedParamGroup()
          await this.getParamOptions(satelliteId)
          await this.getInstructionGroup(satelliteId)
        } finally {
          this.loading = false
        }
      },
      immediate: true,
    },
  },
  created() {
    this.getRuleTypeList()
  },
  methods: {
    /**
     * 获取规则列表
     */
    async getRuleTypeList() {
      let promise = await watchRule.getRuleTypeList()
      if (promise.data.status) {
        let info = promise.data.info
        store.commit('flowManagement/SET_RULE_TYPE_LIST', info)
        let codeParamSizeMaps = {}
        Object.values(info).forEach((e) => {
          e.forEach((item) => {
            codeParamSizeMaps[item.code] = item.components?.length || 0
          })
        })
        store.commit('flowManagement/SET_CODE_PARAMSIZE_MAPS', codeParamSizeMaps)
      }
    },
    /**
     * 取消
     */
    cancelForm() {
      this.$emit('sonEvent', 'cancelForm')
    },
    /**
     * 保存表单
     */
    saveFlow() {
      this.$emit('sonEvent', 'saveFlow')
    },
    /**
     * 提交表单
     */
    handleConfirm() {
      this.$emit('sonEvent', 'handleConfirm')
    },
    /**
     * 点击step，跳转到步骤，并存储步骤
     */
    async jumpStep(index) {
      let targetStep = index + 1
      /* 向后跳转时，验证当前步骤 */
      if (targetStep > this.currentStep) {
        let isStepValid = await this.checkStepValid(this.currentStep)
        if (isStepValid) {
          this.updateScrollTop(index)
          store.commit('flowManagement/SET_CURRENT_STEP', targetStep)
          return
        }
      } else {
        this.updateScrollTop(index)
        store.commit('flowManagement/SET_CURRENT_STEP', targetStep)
      }
    },
    /**
     * 更新滚动条位置
     */
    updateScrollTop(index) {
      this.$EventBus.$emit('updateScrollTop', index)
    },
    /**
     * 步骤向后跳转时，验证当前步骤配置是否合法
     */
    async checkStepValid(currentStep) {
      let checkErrorInfoStatus = this.checkErrorInfo(currentStep)
      let checkInsPrivateStatus = this.checkInsPrivate(currentStep)
      let checkRuleDescStatus = this.checkRuleDesc(currentStep)
      let checkFormulaStatus = await this.previewFormulaInfo(currentStep)
      if (
        checkErrorInfoStatus &&
        checkInsPrivateStatus &&
        checkRuleDescStatus &&
        checkFormulaStatus
      ) {
        return true
      } else {
        return false
      }
    },
    /**
     * 控制上一步下一步，下一步时需要校检公式是否规范
     * @param {Boolean} isForward
     */
    async forwardStep(isForward, currentStep) {
      if (isForward && currentStep < this.currentStepsOptions.length) {
        let isStepValid = await this.checkStepValid(currentStep)
        if (isStepValid) {
          store.commit('flowManagement/SET_CURRENT_STEP', ++currentStep)
        }
      } else if (!isForward && this.currentStep > 1) {
        store.commit('flowManagement/SET_CURRENT_STEP', --currentStep)
      }
      this.updateScrollTop(currentStep - 1)
    },
    /**
     * 校检故障信息是否合法
     */
    checkErrorInfo(currentStep) {
      let judgeObj = Object.values(this.flowMainData)[0]
      if (currentStep !== 1 || judgeObj.type !== 201) return true
      /* 判断除id之后的值是不是全为非空 */
      let flag = Object.keys(judgeObj.errorInfo).every((key) => {
        if (key !== 'id') {
          return !!String(judgeObj.errorInfo[key]).trim()
        } else {
          return true
        }
      })
      if (!flag) {
        this.$message.warning('故障信息所有字段必填')
      }
      return flag
    },
    /**
     * 校检参数选择是否合法
     */
    checkRuleDesc(currentStep) {
      let judgeObj = Object.values(this.flowMainData)[0]
      if (currentStep !== 1 || !(judgeObj.type === 101 || judgeObj.type === 111)) {
        return true
      }
      /* 判断除id之后的值是不是全为非空 */
      let ruleDesc = judgeObj.ruleDesc.trim()
      if (!ruleDesc) {
        this.$message.warning('规则描述必填')
      }
      return !!ruleDesc
    },
    /**
     * 校检类别51 52,指令私有前/后判是否合法
     */
    checkInsPrivate(currentStep) {
      let judgeObj = Object.values(this.flowMainData)[0]
      if (currentStep !== 1 || !(judgeObj.type === 51)) return true
      /* 判断除id之后的值是不是全为非空 */
      let instructionId = judgeObj.typeId
      if (!instructionId) {
        this.$message.warning('请选择指令后继续')
      }
      return !!instructionId
    },
    /**
     * 公式预览，如果失败不进行下一步
     */
    async previewFormulaInfo(currentStep) {
      if (!(currentStep === 2 || currentStep === 4)) return true
      let judgeObj
      if (currentStep === 2) {
        judgeObj = Object.values(this.flowMainData)[0]
      } else if (currentStep === 4) {
        judgeObj = Object.values(this.flowMainData)[1]
      }
      let formula = await this.formulaPreview(judgeObj.formulaInfo)
      if (formula) {
        judgeObj.formula = formula
        return true
      }
    },
    /**
     * 公式预览
     */
    async formulaPreview(formulaInfo) {
      this.formulaLoading = true
      this.isInvalid = false
      this.checkFormulaInfoAction(formulaInfo.children)
      if (this.isInvalid) {
        this.$message.warning('当前表单配置不正确，请检查后进行下一步')
        this.formulaLoading = false
        return
      }
      try {
        let promise = await watchRule.transToExp(formulaInfo)
        if (promise.data.status) {
          let formulaStr = promise.data.info
          return formulaStr
        }
      } finally {
        this.formulaLoading = false
      }
    },
    /* 根据公式json递归，判断合法性，不合法返回值为true时，数据不合格，不发送请求 */
    checkFormulaInfoAction(children) {
      for (let i = 0; i < children.length; i++) {
        let e = children[i]
        if (e.type === 'condition') {
          if (!e.form.paramCode || !e.form.ruleType) {
            this.isInvalid = true
            break
          }
          /* 计算布尔值和非空值总长度 */
          let valuesLength = e.form.values.filter((e) => {
            if (typeof e === 'boolean') {
              return true
            }
            return e.trim()
          }).length
          if (
            this.codeParamSizeMaps &&
            this.codeParamSizeMaps[e.form.ruleType] !== valuesLength
          ) {
            this.isInvalid = true
            break
          }
        } else if (e.type === 'branch') {
          this.checkFormulaInfoAction(e.children)
        }
      }
    },
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      /* 如果vuex已经存在此数据，不再请求 */
      if (this.satIdPackageNameBParamsMaps) return
      let res = await UserModel.queryAuthedParamGroup()
      if (res.data.status) {
        let satIdPackageNameBParamsMaps = res.data.info
        store.commit('flowManagement/SET_SATID_PACKAGE_MAPS', satIdPackageNameBParamsMaps)
      }
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      let packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!packageNameBParamsMap) {
        this.$message.warning('当前卫星没有参数，请选择其他卫星')
        store.commit('flowManagement/SET_PACKAGE_NAME_TREE', [])
        return
      }
      this.packageNameBParamsMap = packageNameBParamsMap
      let packageNameTree = []
      Object.keys(packageNameBParamsMap)?.forEach((e) => {
        let newItem = {
          label: e,
          value: e,
          children: [],
        }
        newItem.children = packageNameBParamsMap[e].map((e) => {
          return {
            label: `${e.paraCode} - ${e.paraName}`,
            value: `${e.paraCode}*${e.id}*${e.procDesc}`,
          }
        })
        packageNameTree.push(newItem)
      })
      store.commit('flowManagement/SET_OLD_SATELLITE_ID', satId)
      store.commit('flowManagement/SET_PACKAGE_NAME_TREE', packageNameTree)
    },
    /**
     * 根据卫星ID获取指令组
     */
    async getInstructionGroup(satelliteId) {
      if (satelliteId === this.cacheSatelliteId && this.insTypeInsListMap) return
      this.isLoading = true
      let res = await InstructionModel.queryInstructionGroupBySatelliteId(satelliteId)
      let result = res.data
      if (!result.status) return
      let insTypeInsListMap = result.info
      store.commit('flowManagement/SET_OLD_SATELLITE_ID', satelliteId)
      store.commit('flowManagement/SET_INS_TYPE_INS_LIST_MAP', insTypeInsListMap)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.app-container {
  display: flex;
  padding: 0 15px;
  height: calc(100vh - 100px);
  flex-direction: column;
  justify-content: space-between;
  &-steps {
    padding: 10px 48px;
    .el-button {
      font-size: 13px;
      padding: 6px 6px;
      background-color: rgba(229, 229, 229, 1);
      color: rgba(128, 128, 128, 1);
      border: none;
      // cursor: default !important;
    }
    .isActive {
      background-color: #409eff;
      color: #409eff;
      :nth-child(2) {
        color: #fff;
      }
    }
    &-serial {
      display: inline-block;
      width: 18px;
      height: 18px;
      line-height: 18px;
      background-color: #fff;
      border-radius: 50%;
      color: (128, 128, 128, 1);
      margin-right: 5px;
    }
  }
  &-content {
    height: calc(100vh - 210px);
    padding: 0 20px 10px;
    overflow: scroll;
  }
  .app-container-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
  }
}
</style>
