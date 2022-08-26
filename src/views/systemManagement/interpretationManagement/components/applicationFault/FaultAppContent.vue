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
      <el-button @click="cancelForm">取 消</el-button>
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
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import { mapState } from 'vuex'
import store from 'store/store'
import FaultInstructionPicker from './FaultInstructionPicker.vue'
import FaultConditionSetting from './FaultConditionSetting.vue'
import JudgeConfig from 'api/sat-basic/JudgeConfig'

export default {
  components: { FaultInstructionPicker, FaultConditionSetting },
  props: {
    data: Object,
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
      personOptions: [],
      currentStep: 1,
      isShowInsPicker: false,
    }
  },
  computed: {
    ...mapState({
      flowMainData: (state) => state.flowManagement.flowMainData,
    }),
    isShowPreCondition() {
      console.log(this.data)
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
        this.setInstructionId(this.data)
        await this.getFormula(this.data)
      } finally {
        this.loading = false
        this.$emit('sonEvent', 'handleConfirm')
      }
    },
    /**
     * 回显故障指令配置中的preFormulaInfo和postFormulaInfo
     */
    async getFormula(data) {
      let prePromise = await JudgeConfig.transToExp(data.preFormulaInfo)
      if (prePromise.data.status) {
        data.preFormula = prePromise.data.info
      }
      if (data.type === 'instruction') {
        let postPromise = await JudgeConfig.transToExp(data.postFormulaInfo)
        if (postPromise.data.status) {
          data.postFormula = postPromise.data.info
        }
      }
    },
    setInstructionId(data) {
      if (data.type === 'instruction') {
        data.tempInstructionId = '123'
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
    forwardStep(isForward) {
      if (isForward && this.currentStep < this.currentStepsOptions.length) {
        this.currentStep++
      } else if (!isForward && this.currentStep > 1) {
        this.currentStep--
      }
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
    padding: 0 20px;
    overflow: scroll;
  }
  .app-container-footer {
    text-align: right;
  }
}
</style>
