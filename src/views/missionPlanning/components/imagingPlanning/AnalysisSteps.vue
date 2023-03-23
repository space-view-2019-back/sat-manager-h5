<!-- 分析步骤页 -->
<template>
  <div class="analysis-steps">
    <el-steps :space="300" :active="currentStep" finish-status="success" align-center>
      <el-step
        v-for="(item,index) in steps"
        :key="item"
        :title="item"
        status="process"
        @click.native="changeActive(index+1)"
      />
    </el-steps>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'

export default {
  name: 'AnalysisBox',
  data () {
    return {
      steps: ['目标选择', '初步分析', '精细分析', '任务添加']
    }
  },
  mounted () {
    this.registerOnEventBus()
  },
  beforeDestroy () {
    this.destroyFromEventBus()
  },
  methods: {
    changeActive (active) {
      this.$EventBus.$emit('setCurrentStep', active)
    },
    /**
     * 设置当前步骤
     */
    setCurrentStep (step) {
      store.commit('imagingPlanning/SET_CURRENT_STEP', step)
    },
    /**
     * 设置当前步骤
     */
    changeCurrentStep (num) {
      store.commit('imagingPlanning/SET_CURRENT_STEP', this.currentStep + num)
    },
    /**
     * 通过EventBus对外暴露接口
     */
    registerOnEventBus () {
      this.$EventBus.$on('setCurrentStep', step => this.setCurrentStep(step))
      this.$EventBus.$on('changeCurrentStep', num => this.changeCurrentStep(num))
    },
    /**
     * 销毁EventBus中对外暴露的接口
     */
    destroyFromEventBus () {
      this.$EventBus.$off('setCurrentStep')
      this.$EventBus.$off('changeCurrentStep')
    }
  },
  computed: {
    ...mapState({
      currentStep: state => state.imagingPlanning.currentStep
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.analysis-steps {
  width: 100%;
  height: 100%;
}

::v-deep .el-steps {
  height: 100%;
  justify-content: center;

  .el-step {
    cursor: pointer;

    .el-step__icon {
      width: 22px;
      height: 22px;
      font-size: 12px;
    }

    .el-step__title {
      font-size: 12px;
      line-height: 30px;
    }

    .el-step__head.is-process {
      color: #2f69dd;
      border-color: #2f69dd;
    }
  }
}
</style>
