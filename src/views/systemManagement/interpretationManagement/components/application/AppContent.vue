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
      <ChooseCategory v-show="currentStep === 1" />
      <!-- 条件设置 -->
      <ConditionSetting v-show="currentStep === 2" />
      <!-- 设置规则 -->
      <RuleSetting v-show="currentStep === 3" />
      <!-- 后判条件设置 -->
      <ConditionSetting v-show="currentStep === 4" />
      <!-- 后判设置规则 -->
      <RuleSetting v-show="currentStep === 5" />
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
import ChooseCategory from './ChooseCategory.vue'
import ConditionSetting from './ConditionSetting.vue'
import RuleSetting from './RuleSetting.vue'
import { mapState } from 'vuex'
import store from 'store/store'

export default {
  components: { ChooseCategory, ConditionSetting, RuleSetting },
  data() {
    return {
      loading: false,
      stepsOptions: {
        instructionSteps: ['选择分类', '前判条件', '前判处置', '后判条件', '后判处置'],
        InterpretationSteps: ['选择分类', '条件设置', '设置规则'],
      },
      currentStepsOptions: [],
    }
  },
  computed: {
    ...mapState({
      interpretationType: (state) => state.flowManagement.interpretationType,
      currentStep: (state) => state.flowManagement.currentStep,
    }),
  },
  watch: {
    interpretationType: {
      handler: function (newValue) {
        if (newValue === 1) {
          /* 指令判读 */
          this.currentStepsOptions = this.stepsOptions.instructionSteps
        } else {
          /* 卫星健康判读 */
          this.currentStepsOptions = this.stepsOptions.InterpretationSteps
        }
      },
      immediate: true,
    },
  },
  methods: {
    cancelForm() {
      this.$emit('sonEvent', 'cancelForm')
    },
    handleConfirm() {
      this.$emit('sonEvent', 'handleConfirm')
    },
    /**
     * 点击step，跳转到步骤，并存储步骤
     */
    jumpStep(index) {
      this.updateScrollTop(index)
      let currentStep = index + 1
      store.commit('flowManagement/SET_CURRENT_STEP', currentStep)
    },
    /**
     * 更新滚动条位置
     */
    updateScrollTop(index) {
      let top = document.querySelector('.flow-container-page') || document.querySelector('.flow-container-page-small')
      if (index > 1) {
        top.scrollTop = (index - 2) * 221 + 346
      } else {
        top.scrollTop = 0
      }
    },
    /**
     * 控制上一步下一步
     * @param {Boolean} isForward
     */
    forwardStep(isForward, currentStep) {
      if (isForward && currentStep < this.currentStepsOptions.length) {
        store.commit('flowManagement/SET_CURRENT_STEP', ++currentStep)
      } else if (!isForward && this.currentStep > 1) {
        store.commit('flowManagement/SET_CURRENT_STEP', --currentStep)
      }
      this.updateScrollTop(currentStep - 1)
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
