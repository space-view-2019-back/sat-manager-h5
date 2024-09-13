<template>
  <div v-if="inputGnssDataInfo && tle"
       style="width:98%;background:lightgrey;margin: 10px 0;border-radius: 10px;padding:10px;">
    <span style="font-weight: bold">输入GNSS信息</span><br/>
    星时范围：【{{ inputGnssDataInfo.startTime }} ~ {{ inputGnssDataInfo.endTime }}】<br/>
    数据个数：【{{ inputGnssDataInfo.total }}】<br/>
    正确个数：【{{ inputGnssDataInfo.right }}】<br/>
    错误个数：【{{ inputGnssDataInfo.error }}】<br/><br/>

    <span style="font-weight: bold">TLE信息</span><br/>
    TLE 时间：  【{{ tle.tleTime }}】<br/>
    TLE Line1：【{{ tle.tleLine1 }}】<br/>
    TLE Line2：【{{ tle.tleLine2 }}】<br/>
  </div>
</template>

<script>

export default {
  data () {
    return {
      inputGnssDataInfo: null,
      tle: null
    }
  },
  mounted () {
    this.$EventBus.$on('updateInputInformation', (gnssPredictResult) => {
      this.inputGnssDataInfo = gnssPredictResult.inputGnssDataInfo
      this.tle = gnssPredictResult.tle
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('updateInputInformation')
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
