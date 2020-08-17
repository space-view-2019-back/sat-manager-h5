<template>
  <div>
    <h1 style="text-align: center">遥测计划总览</h1>
    <!-- 全部用户信息显示 -->
    <pl-table :data="tableData" element-loading-text="拼命加载中" v-loading.body="isTableLoading"
              border fit highlight-current-row stripe>
      <pl-table-column align="center" label="序号" type="index" width="70"/>
      <pl-table-column align="center" label="站点" prop="station" min-width="130"/>
      <pl-table-column align="center" label="开始时间" prop="startTime" min-width="160"/>
      <pl-table-column align="center" label="结束时间" prop="endTime" min-width="160"/>
      <pl-table-column align="center" label="时长(min)" prop="duration" min-width="160"/>
      <pl-table-column align="center" label="最高仰角(°)" prop="angle" min-width="160"/>
      <pl-table-column align="center" label="所属卫星" prop="satellite.cnName" min-width="160"/>
      <pl-table-column align="center" label="更新时间" prop="updateTime" min-width="160"/>
    </pl-table>
  </div>
</template>

<script>
  import ObservePlanModel from 'api/ObservePlanModel'

  export default {
    data () {
      return {
        tableData: [], // 表格的数据
        isTableLoading: false // 数据加载等待动画
      }
    },
    mounted () {
      this.getLatestScheduleJob()
    },
    methods: {
      async getLatestScheduleJob () {
        let promise = await ObservePlanModel.getLatestScheduleJob(500)
        this.tableData = promise.data
      }
    }
  }
</script>

<style rel="stylesheet/scss" lang="scss">

</style>
