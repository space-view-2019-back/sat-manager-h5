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
              :class="{ isActive: index < currentStep }"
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
        :personOptions="personOptions"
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
        :personOptions="personOptions"
        :ruleData="getBackFlowMainData"
        v-if="currentStep === 5"
      />
    </div>
    <div class="app-container-footer">
      <el-button @click="cancelForm">取 消</el-button>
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
        :loading="loading"
        v-if="currentStep === currentStepsOptions.length"
      >
        {{ loading ? '提交中 ...' : '提 交' }}
      </el-button>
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
  },
  data() {
    return {
      loading: false,
      stepsOptions: {
        instructionSteps: ['选择分类', '前判条件', '前判处置', '后判条件', '后判处置'],
        interpretationSteps: ['选择分类', '条件设置', '设置规则'],
      },
      currentStepsOptions: [],
      satIdPackageNameBParamsMaps: null,
      personOptions: [],
      formulaLoading: false,
      packageNameBParamsMap: {},
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      currentStep: (state) => state.flowManagement.currentStep,
      cardCount: (state) => state.flowManagement.cardCount,
      currentMode: (state) => state.flowManagement.currentMode,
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
        if (this.currentMode === 'modify' || this.currentMode === 'draft') {
          /* 卫星变化时，如果当前模式为modify或draft,则请求当前内容的卫星id */
          satelliteId = Object.values(this.flowMainData)[0]['satelliteId']
        }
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
      deep: true,
    },
  },
  created() {
    this.getAllUserInfos()
  },
  methods: {
    /**
     * 获取所有的用户信息
     */
    async getAllUserInfos() {
      let params = {
        size: 5000,
        current: 1,
      }
      let promise = await UserModel.getAllUserInfos(params)
      if (!promise.data.status) return
      this.personOptions = promise.data.info.records.map((e) => {
        return {
          label: e.nickname,
          value: e.id,
        }
      })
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
    jumpStep(index) {
      // this.updateScrollTop(index)
      // let currentStep = index + 1
      // store.commit('flowManagement/SET_CURRENT_STEP', currentStep)
    },
    /**
     * 更新滚动条位置
     */
    updateScrollTop(index) {
      this.$EventBus.$emit('updateScrollTop', index)
    },
    /**
     * 控制上一步下一步，下一步时需要校检公式是否规范
     * @param {Boolean} isForward
     */
    async forwardStep(isForward, currentStep) {
      if (isForward && currentStep < this.currentStepsOptions.length) {
        let checkStatus = await this.previewFormulaInfo(currentStep)
        checkStatus && store.commit('flowManagement/SET_CURRENT_STEP', ++currentStep)
      } else if (!isForward && this.currentStep > 1) {
        store.commit('flowManagement/SET_CURRENT_STEP', --currentStep)
      }
      this.updateScrollTop(currentStep - 1)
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
      } else {
        this.$message.warning('请检查公式配置')
        return false
      }
    },
    /**
     * 公式预览
     */
    async formulaPreview(formulaInfo) {
      this.formulaLoading = true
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
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      let res = await UserModel.queryAuthedParamGroup()
      if (res.data.status) {
        this.satIdPackageNameBParamsMaps = res.data.info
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
            value: e.paraCode,
          }
        })
        packageNameTree.push(newItem)
      })
      store.commit('flowManagement/SET_PACKAGE_NAME_TREE', packageNameTree)
    },
    /**
     * 根据卫星ID获取指令组
     */
    async getInstructionGroup(satelliteId) {
      this.isLoading = true
      let res = await InstructionModel.queryInstructionGroupBySatelliteId(satelliteId)
      let result = res.data
      if (!result.status) return
      let insTypeInsListMap = result.info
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
      cursor: default !important;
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
    text-align: right;
  }
}
</style>
