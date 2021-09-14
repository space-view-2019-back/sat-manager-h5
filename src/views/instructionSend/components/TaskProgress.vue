<template>
  <div v-if="currentPlan"
       class="instruction-send-task-progress__main-controller">
    <div class="instruction-send-task-progress__info">
      <span>
        {{ currentPlan ? (currentPlan.scheduledStartTime && currentPlan.scheduledStartTime.replaceAll('-', '/')) : '' }}
      </span>
      <span>
        {{ progressDescription }}
      </span>
      <span>
        {{ currentPlan ? (currentPlan.scheduledEndTime && currentPlan.scheduledEndTime.replaceAll('-', '/')) : '' }}
      </span>
    </div>
    <el-progress
      :stroke-width="2"
      :show-text="false"
      stroke-linecap="square"
      :percentage="percentage"
      color="#909399"/>
  </div>

  <div v-else
       class="instruction-send-task-progress__main-controller">
    <div style="color: gray">无对应过境圈次</div>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data () {
    return {
      percentage: 0,
      progressDescription: ''
    }
  },
  mounted () {
  },
  methods: {
    getPercentage (planId) {
      /* 判断是否切换圈次若已切换原定时器不再执行 */
      if (!this.currentPlan || this.currentPlan.id !== planId) {
        return
      }
      let currentTime = Date.now()
      let startTime = new Date(this.currentPlan.scheduledStartTime).getTime()
      let endTime = new Date(this.currentPlan.scheduledEndTime).getTime()
      if (currentTime >= endTime) {
        this.percentage = 100
        let dValue = (currentTime - endTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `已过境${minus}分${second}秒`
      } else if (currentTime >= startTime) {
        this.percentage = parseFloat(((currentTime - startTime) * 100.0 / (endTime - startTime)).toFixed(1))
        let dValue = (endTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `离出境${minus}分${second}秒`
      } else if (currentTime < startTime) {
        this.percentage = 0
        let dValue = (startTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `离过境${minus}分${second}秒`
      }
      setTimeout(() => {
        this.getPercentage(planId)
      }, 1000)
    }
  },
  computed: {
    ...mapState({
      currentPlan: state => state.instructionSend.currentPlan
    })
  },
  watch: {
    currentPlan (newVal, oldVal) {
      if (!newVal) {
        this.percentage = 0
        this.progressDescription = ''
        return
      }
      this.getPercentage(newVal.id)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send-task-progress {
  &__main-controller{
    background: white;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  &__info {
    width: 98%;
    display: flex;
    justify-content: space-between;
    padding: 10px;
    font-size: 12.5px;
    color: #909399;
  }
}
</style>
