<template>
  <div class="instruction-send-task-progress__main-controller">
    <span>{{ currentPlan.scheduledStartTime }}</span>
    <el-progress
      :text-inside="true"
      :stroke-width="20"
      :percentage="percentage"
      :color="colors"/>
    <span>{{ currentPlan.scheduledEndTime }}</span>

    <span>
      ，{{ progressDescription }}
    </span>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data () {
    return {
      percentage: 0,
      progressDescription: '距离过境时间还有5分20秒',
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
        this.progressDescription = `卫星已出境${minus}分${second}秒`
      } else if (currentTime >= startTime) {
        this.percentage = parseFloat(((currentTime - startTime) * 100.0 / (endTime - startTime)).toFixed(1))
        let dValue = (endTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `卫星距离出境还剩${minus}分${second}秒`
      } else if (currentTime < startTime) {
        this.percentage = 0
        let dValue = (startTime - currentTime) / 1000
        let minus = Math.floor(dValue / 60)
        let second = Math.floor(dValue % 60)
        this.progressDescription = `卫星距离过境还剩${minus}分${second}秒`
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
      newVal.scheduledStartTime = '2021-07-14 09:40:00'
      newVal.scheduledEndTime = '2021-07-14 09:42:00'
      this.getPercentage(newVal.id)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.instruction-send-task-progress__main-controller {
  display: flex;
  flex-direction: row;
  justify-items: center;

  & > span {
    margin-top: 4.5px;
    padding: 0 4px 0 4px;
    font-size: 10px;
  }
}
</style>
