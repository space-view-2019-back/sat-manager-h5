<template>
  <div class="small-tool">
    <el-card class="box-card">
      <div class="item" @click="telemetryPlaybackVisible = true">遥测帧文件回放</div>
    </el-card>

    <el-card class="box-card">
      <div class="item" @click="AITDataExtractVisible = true">AIT地面遥测数据提取</div>
    </el-card>

    <TelemetryPlayback :visible.sync="telemetryPlaybackVisible" />

    <AITDataExtract :visible.sync="AITDataExtractVisible" />
  </div>
</template>

<script>
import TelemetryPlayback from './components/TelemetryPlayback.vue'
import AITDataExtract from './components/AITDataExtract.vue'

export default {
  data() {
    return {
      telemetryPlaybackVisible: false,
      AITDataExtractVisible: false,
    }
  },
  components: {
    TelemetryPlayback,
    AITDataExtract,
  },
  methods: {},
}
</script>
<style rel="stylesheet/scss" lang="scss" scoped>
.small-tool {
  display: flex;
  flex-wrap: wrap;
}
.box-card {
  width: 20%;
  height: 100px;
  text-align: center;
  line-height: 100px;
  margin-right: 10px;

  :deep(.el-card__body) {
    padding: 0 !important;
    user-select: none;
    cursor: pointer;
    .item {
      font-size: 14px;
    }
  }
}
</style>
