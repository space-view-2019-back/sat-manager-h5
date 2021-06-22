<template>
  <div id="data-info-summary-card">
    <v-card ref="cardComponent" :card="cardOptions">
      <div class="table-container">
        <div class="data-receive-progress">
          <el-row>
            <el-col :span="8">
              数传数据接收进度
            </el-col>
            <el-col :span="16">
              <el-progress :text-inside="true" :stroke-width="14" :percentage="0" color="#409eff"></el-progress>
            </el-col>
          </el-row>
        </div>
        <div class="data-push-progress">
          <el-row>
            <el-col :span="8">
              数传数据推送进度
            </el-col>
            <el-col :span="16">
              <el-progress :text-inside="true" :stroke-width="14" :percentage="0" color="#409eff"></el-progress>
            </el-col>
          </el-row>
        </div>
        <div class="data-accumulate-size">
          <el-row type="flex" align="middle">
            <el-col :span="8">
              累计接收数据
            </el-col>
            <el-col class="data-size-number" :span="6">
              0
            </el-col>
            <el-col class="data-size-unit" :span="6">
              GB
            </el-col>
          </el-row>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script>
import Card from './common/Card'

export default {
  name: 'DataInfoSummary',
  components: {
    'v-card': Card
  },
  data () {
    return {
      cardOptions: {
        title: '数据接收统计',
        desc: 'Data Transmission Info Summary',
        width: 300,
        height: 300,
        padding: 10
      }
    }
  },
  mounted () {
    this.getScreenSize()
    // 调用card子组件的方法绘制背景框svg
    this.$refs.cardComponent.generateSvg()
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = document.body.clientWidth * 0.25
      this.cardOptions.height = document.body.clientHeight * 0.2
    }
  }
}
</script>

<style scoped>
#data-info-summary-card {
  position: relative;
  top: 80px;
}

.table-container {
  width: 400px;
  height: 20vh;
  padding: 10px;
  font-size: 10px;
  background-color: transparent;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.data-size-number {
  font-size: 30px;
  font-weight: bolder;
}

/deep/ .el-progress-bar__outer, /deep/ .el-progress-bar__inner {
  border-radius: 0;
}

</style>
