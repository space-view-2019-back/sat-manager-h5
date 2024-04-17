<template>
  <div v-if="inputGnssInfo && tle"
       style="width:98%;background:lightgrey;margin: 10px 0;border-radius: 10px;padding:10px;">
    <span style="font-weight: bold">输入GNSS信息</span><br/>
    星时范围：【{{ inputGnssInfo.startTime }} ~ {{ inputGnssInfo.endTime }}】<br/>
    数据个数：【{{ inputGnssInfo.total }}】<br/>
    正确个数：【{{ inputGnssInfo.right }}】<br/>
    错误个数：【{{ inputGnssInfo.error }}】<br/><br/>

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
      inputGnssInfo: null,
      tle: null
    }
  },
  mounted () {
    this.$EventBus.$on('updateInputInformation', (gnssForecastResult) => {
      this.inputGnssInfo = gnssForecastResult.inputGnssInfo
      this.tle = gnssForecastResult.tle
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
