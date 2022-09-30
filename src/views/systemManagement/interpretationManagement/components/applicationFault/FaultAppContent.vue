<template>
  <div class="app-container">
    <div class="app-container-steps">
      <el-steps :active="currentStep">
        <el-step v-for="(item, index) in getCurrentStepsOptions" :key="index">
          <template #icon>
            <el-button
              type="primary"
              round
              @click="jumpStep(index)"
              :class="{ isActive: index === currentStep - 1 }"
            >
              <span class="app-container-steps-serial">{{ index + 1 }}</span>
              <span>{{ item }}</span>
            </el-button>
          </template>
        </el-step>
      </el-steps>
    </div>
    <div class="app-container-content">
      <!-- 选择指令 -->
      <FaultInstructionPicker :data="data" v-show="isShowInsPicker" />
      <!-- 前判条件 -->
      <FaultConditionSetting
        :conditionData="data"
        :key="1"
        label="pre"
        v-show="isShowPreCondition"
      />
      <!-- 后判条件 -->
      <FaultConditionSetting
        :conditionData="data"
        :key="2"
        label="post"
        v-show="currentStep === 3"
      />
    </div>
    <div class="app-container-footer">
      <!-- <el-button @click="cancelForm">取 消</el-button> -->
      <div class="flex-center">
        <el-button @click="forwardStep(false, currentStep)" v-show="currentStep > 1">
          上一步
        </el-button>
        <el-button
          @click="forwardStep(true, currentStep)"
          v-show="currentStep < currentStepsOptions.length"
          type="primary"
        >
          下一步
        </el-button>
        <el-button
          type="primary"
          @click="handleConfirm"
          :loading="loading"
          v-if="currentStep === currentStepsOptions.length"
        >
          {{ loading ? '提交中 ...' : '确 定' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import FaultInstructionPicker from './FaultInstructionPicker.vue'
import FaultConditionSetting from './FaultConditionSetting.vue'
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { mapState } from 'vuex'

export default {
  components: { FaultInstructionPicker, FaultConditionSetting },
  props: {
    data: Object,
    drawerVisible: Boolean,
  },
  data() {
    return {
      loading: false,
      stepsOptions: {
        instructionSteps: ['指令选择', '前判条件', '后判条件'],
        conditionSteps: ['条件设置'],
      },
      currentStepsOptions: ['指令选择', '前判条件', '后判条件'],
      satIdPackageNameBParamsMaps: null,
      userOptions: [],
      currentStep: 1,
      isShowInsPicker: false,
      dataBackup: null,
      isInvalid: false,
    }
  },
  computed: {
    ...mapState({
      codeParamSizeMaps: (state) => state.flowManagement.codeParamSizeMaps,
    }),
    isShowPreCondition() {
      if (this.data.type === 'group') {
        return true
      } else if (this.data.type === 'instruction' && this.currentStep === 2) {
        return true
      }
    },
    getCurrentStepsOptions() {
      if (this.data.type === 'instruction') {
        if (this.currentStep === 1) {
          this.isShowInsPicker = true
        } else {
          this.isShowInsPicker = false
        }
        this.currentStepsOptions = this.stepsOptions.instructionSteps
      } else {
        this.currentStep = 1
        this.isShowInsPicker = false
        this.currentStepsOptions = this.stepsOptions.conditionSteps
      }
      return this.currentStepsOptions
    },
  },
  watch: {
    drawerVisible(newValue) {
      /* 关闭抽屉时，显示当前配置公式 */
      if (!newValue) {
        console.log(this.currentStep);
        this.previewFormulaInfo(this.currentStep)
      }
    },
    currentStep(_, frontStep) {
      /* 离开前判条件或后判条件时，显示当前配置公式 */
      if (frontStep === 2 || frontStep === 3) {
        console.log(frontStep)
        this.previewFormulaInfo(frontStep)
      }
    },
  },
  methods: {
    /**
     * 取消
     */
    cancelForm() {
      this.$emit('sonEvent', 'cancelForm')
    },
    /**
     * 提交表单
     */
    async handleConfirm() {
      this.loading = true
      try {
        if (this.currentStep !== 1) {
          await this.previewFormulaInfo(this.currentStep)
        }
        this.currentStep = 1
      } finally {
        this.loading = false
        this.$emit('sonEvent', 'handleConfirm')
      }
    },
    /**
     * 回显故障指令配置中的preFormulaInfo和postFormulaInfo
     */
    async getPostFormula(data) {
      let prePromise = await WatchRule.transToExp(data.preFormulaInfo)
      if (prePromise.data.status) {
        data.preFormula = prePromise.data.info
      }
    },
    setInstructionId(data) {
      if (data.type === 'instruction') {
        data.instructionId = data.tempInstructionId
      }
    },
    /**
     * 点击step，跳转到步骤，并存储步骤
     */
    jumpStep(index) {
      this.currentStep = index + 1
    },
    /**
     * 控制上一步下一步
     * @param {Boolean} isForward
     */
    async forwardStep(isForward) {
      if (isForward && this.currentStep < this.currentStepsOptions.length) {
        this.currentStep++
      } else if (!isForward && this.currentStep > 1) {
        this.currentStep--
      }
    },
    /**
     * 公式预览，如果失败不进行下一步
     */
    async previewFormulaInfo(currentStep) {
      if (currentStep === 2 || (currentStep === 1 && this.data.type === 'group')) {
        /* 检验公式合法性，不合法请求中断 */
        let isBreak = this.checkFormulaInfo('pre')
        if (isBreak) {
          this.data.preFormula = ''
          return
        }
        let prePromise = await WatchRule.transToExp(this.data.preFormulaInfo)
        if (prePromise.data.status) {
          this.data.preFormula = prePromise.data.info
        } else {
          this.data.preFormula = ''
        }
      } else if (currentStep === 3) {
        let isBreak = this.checkFormulaInfo('post')
        if (isBreak) {
          this.data.postFormula = ''
          return
        }
        let postPromise = await WatchRule.transToExp(this.data.postFormulaInfo)
        if (postPromise.data.status) {
          this.data.postFormula = postPromise.data.info
        } else {
          this.data.postFormula = ''
        }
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
          let valuesLength = e.form.values.filter((e) => e).length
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
    checkFormulaInfo(type) {
      this.isInvalid = false
      if (type === 'pre') {
        let preFormulaInfo = this.data.preFormulaInfo
        this.checkFormulaInfoAction(preFormulaInfo.children)
      } else if (type === 'post') {
        let postFormulaInfo = this.data.postFormulaInfo
        this.checkFormulaInfoAction(postFormulaInfo.children)
      }
      return this.isInvalid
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
      padding: 6px 16px;
      background-color: rgba(229, 229, 229, 1);
      color: rgba(128, 128, 128, 1);
      border: none;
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
    justify-content: flex-end;
    align-items: center;
    padding: 0 20px;
  }
}
</style>
