<template>
  <!-- TLE数据Dialog -->
  <el-dialog v-if="tleData.data" title="TLE数据" :visible.sync="tleData.visible" width="30%">
    <p>{{ tleData.data.name }}</p>
    <p>爬取时间：{{ tleData.data.insertTime }}</p>
    <p>两行数时间：{{ tleData.data.tleTime }}</p>
    <p>{{ tleData.data.tleLine1 }}</p>
    <p>{{ tleData.data.tleLine2 }}</p>

    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="tleData.visible = false">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import TleModel from 'api/TleModel'

export default {
  name: 'TleDialog',
  props: {
    tleData: {
      type: Object
    }
  },
  watch: {
    'tleData.satelliteId': {
      async handler (newVal, oldVal) {
        if (!this.tleData.satelliteId) {
          return
        }
        let tlePromise = await TleModel.getLatestTleBySatelliteId(this.tleData.satelliteId)
        this.$set(this.tleData, 'data', tlePromise.data.info)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
