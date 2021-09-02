<!-- 实时遥测组件 -->
<template>
  <el-card shadow="never" :body-style="{padding:'0px'}">
    <u-table ref="plTable" stripe empty-text="暂无数据..." size="small" use-virtual beautifyTable
             :row-height="40" :border="false" :data-changes-scroll-top="false" :height="tableHeight"
             show-body-overflow="tooltip">
      <u-table-column label="序号" type="index" align="center" width="50"/>
      <u-table-column label="参数代号" align="center" width="70" prop="paraCode"/>
      <u-table-column label="参数名" align="center" min-width="200" prop="paraName"/>
      <u-table-column label="工程值" align="center" min-width="100" prop="paramValueDetail"/>
      <u-table-column label="星上时间" align="center" min-width="140" prop="satelliteTime"/>
      <u-table-column label="更新时间" align="center" min-width="140" prop="insertTime"/>
    </u-table>
  </el-card>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data () {
    return {
      /**
       * table高度
       */
      tableHeight: 0
    }
  },
  mounted () {
    this.initTableHeight()
  },
  methods: {
    initTableHeight () {
      this.$nextTick(() => {
        this.tableHeight = document.getElementsByClassName('telemetry-container')[0].clientHeight
      })
    }
  },
  computed: {
    ...mapState({
      judgeParamData: state => state.instructionSend.judgeParamData,
      currentPlan: state => state.instructionSend.currentPlan
    })
  },
  watch: {
    judgeParamData (newData, oldData) {
      this.$refs.plTable.reloadData(newData)
    },
    currentPlan (newVal, oldVal) {
      /* 切换圈次时清除历史数据 */
      this.$refs.plTable.reloadData([])
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">

</style>
