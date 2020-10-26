<template>
  <div>
    首页
  </div>
</template>

<script>

export default {
  data () {
    return {
      tableData: [], // 表格的数据
      isTableLoading: false // 数据加载等待动画
    }
  },
  mounted () {
    this.$router.push({ path: '/telemetryPlan' })
  },
  methods: {}
}
</script>

<style rel="stylesheet/scss" lang="scss">

</style>
