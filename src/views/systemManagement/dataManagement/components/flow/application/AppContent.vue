<template>
  <div class="app-container">
    <div class="app-container-steps">
      <el-steps :active="currentStep">
        <el-step
          v-for="(item, index) in stepsOptions" 
          :key="index"
        >
          <template #icon>
            <el-button 
              type="primary" round @click="handleStep(index)"
              :class="{'isActive': index < currentStep}"
            >
              <span class="app-container-steps-serial">{{index + 1}}</span>
              <span> {{ item }} </span>
            </el-button>
          </template>
        </el-step>
      </el-steps>
    </div>
    <div class="app-container-content">
      <!-- 选择分类 -->
      <ChooseCategory v-if="currentStep === 1" />
      <!-- 条件设置 -->
      <ConditionSetting v-if="currentStep === 2" />
      <!-- 设置规则 -->
      <RuleSetting v-if="currentStep === 3" />
    </div>
    <div class="app-container-footer">
      <el-button type="primary" @click="handleConfirm" 
        :loading="loading" v-if="currentStep ==3"
      >
        {{loading ? "提交中 ..." : "确 定"}}</el-button>
      <el-button @click="forwardStep(true)" v-show="currentStep < 3" type="primary">下一步</el-button>
      <el-button @click="forwardStep(false)" v-show="currentStep > 1">上一步</el-button>
      <el-button @click="cancelForm">取 消</el-button>
    </div>
  </div>
</template>

<script>
import ChooseCategory from "./ChooseCategory.vue";
import ConditionSetting from "./ConditionSetting.vue";
import RuleSetting from "./RuleSetting.vue";
export default {
  components: { ChooseCategory, ConditionSetting, RuleSetting },
  data() {
    return {
      loading: false,
      currentStep: 1,
      stepsOptions: ['选择分类', '条件设置', '设置规则']
    }
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {
    cancelForm() {
      this.$emit('sonEvent', 'cancelForm')
    },
    handleConfirm() {
      this.$emit('sonEvent', 'handleConfirm')
    },
    /**
     * 点击step，跳转到步骤
     */
    handleStep(index) {
      this.currentStep = index + 1
    },
    /**
     * 控制上一步下一步
     * @param {Boolean} flag 
     */
    forwardStep(flag) {
      if(flag) {
        this.currentStep < 3 && this.currentStep++
      } else {
        this.currentStep > 1 && this.currentStep--
      }
    },
  },
};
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
        padding: 8px 10px;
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
      height: calc(100vh - 250px);
      padding: 0 20px;
      overflow: scroll;
    }
    .app-container-footer {
      text-align: right;
    }
  }
</style>
