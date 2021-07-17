<template>
  <div class="instruction-send-task-progress__main-controller">
    <span>{{ currentPlan.scheduledStartTime.replaceAll('-', '/') }}</span>
    <el-progress
      :text-inside="true"
      :stroke-width="17"
      :percentage="percentage"
      :color="colors"/>
    <span>{{ currentPlan.scheduledEndTime.replaceAll('-', '/') }}</span>

    <span>
      {{ progressDescription }}
    </span>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data () {
    return {
      percentage: 0,
      progressDescription: '',
      colors: [{
        color: '#5cb87a',
        percentage: 60
      }, {
        color: '#e6a23c',
        percentage: 80
      }, {
        color: '#f56c6c',
        percentage: 100
      }]
    }
  },
  mounted () {
  },
  methods: {
    getPercentage (planId) {
      /* 判断是否切换圈次若已切换原定时器不再执行 */
      if (this.currentPlan.id !== planId) {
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
        this.progressDescription = `卫星已过境${minus}分${second}秒`
      } else if (currentTime >= startTime) {
        this.percentage = parseFloat(((currentTime - startTime) * 100.0 / (endTime - startTime)).toFixed(1))
        let dValue = (endTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `卫星离过境${minus}分${second}秒`
      } else if (currentTime < startTime) {
        this.percentage = 0
        let dValue = (startTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `卫星离过境${minus}分${second}秒`
      }
      setTimeout(() => {
        this.getPercentage(planId)
        // debugger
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
      this.getPercentage(newVal.id)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send-task-progress__main-controller {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;

  & > span {
    padding: 0 4px 2px 4px;
    font-size: 12.5px;
  }
}
</style>
