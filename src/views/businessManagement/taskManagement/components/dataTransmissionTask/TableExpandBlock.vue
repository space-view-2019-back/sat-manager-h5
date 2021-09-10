<template>
  <div class="main-container">
    <!-- 数传帧质量详情 -->
    <el-descriptions class="margin-top" title="数传详情" :column="3">
      <el-descriptions-item label="总帧数量">
        {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).totalCount : '暂无' }}
      </el-descriptions-item>
      <el-descriptions-item label="正确帧数量">
        {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).rightCount : '暂无' }}
      </el-descriptions-item>
      <el-descriptions-item label="错误帧数量">
        {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).errorCount : '暂无' }}
      </el-descriptions-item>
      <el-descriptions-item label="数传帧质量">
        {{ task.datFileQualityDetail ? getDatFileQualityDetail(task.datFileQualityDetail) : '暂无' }}
      </el-descriptions-item>
      <el-descriptions-item label="数传文件路径">
        {{ task.datFilePath }}
      </el-descriptions-item>
    </el-descriptions>

    <!-- 地面站详情 -->
    <el-descriptions
      v-if="task.station"
      :column="4"
      title="地面站详情"
      class="margin-top"
      style="margin-top: 8px">
      <el-descriptions-item label="名称">
        {{ task.station.name }}
      </el-descriptions-item>
      <el-descriptions-item label="运营商">
        <el-tag size="small">{{ task.provider.name }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="负责人">
        {{ task.station.manager }}
      </el-descriptions-item>
      <el-descriptions-item label="负责人电话">
        {{ task.station.managerMobile }}
      </el-descriptions-item>
      <el-descriptions-item label="经度">
        {{ task.station.longitude }}
      </el-descriptions-item>
      <el-descriptions-item label="纬度">
        {{ task.station.latitude }}
      </el-descriptions-item>
      <el-descriptions-item label="高程">
        {{ task.station.altitude }}
      </el-descriptions-item>
      <el-descriptions-item label="天线口径">
        {{ task.station.antennaAperture }}
      </el-descriptions-item>
    </el-descriptions>

    <!-- 测控圈次详情 -->
    <el-descriptions
      v-if="task.telemetryPlan"
      :column="4"
      title="测控圈次详情"
      class="margin-top"
      style="margin-top: 8px">
      <el-descriptions-item label="圈次代号">
        {{ task.telemetryPlan.code }}
      </el-descriptions-item>
      <el-descriptions-item label="最高仰角">
        {{ task.telemetryPlan.maxElevation }}
      </el-descriptions-item>
      <el-descriptions-item label="最低仰角">
        {{ task.telemetryPlan.minElevation }}
      </el-descriptions-item>
      <el-descriptions-item label="值班人员">
        {{ task.telemetryPlan.caretakerUserName || '未设定' }}
      </el-descriptions-item>
      <el-descriptions-item label="预计开始时间">
        {{ task.telemetryPlan.scheduledStartTime }}
      </el-descriptions-item>
      <el-descriptions-item label="预计结束时间">
        {{ task.telemetryPlan.scheduledEndTime }}
      </el-descriptions-item>
      <el-descriptions-item label="实际开始时间">
        {{ task.telemetryPlan.actualStartTime || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="实际结束时间">
        {{ task.telemetryPlan.actualEndTime || '无' }}
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script>
export default {
  props: {
    task: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  components: {},
  data () {
    return {}
  },
  methods: {
    getDatFileQualityDetail (datFileQualityDetail) {
      const {
        totalCount,
        rightCount
      } = JSON.parse(datFileQualityDetail)
      return (rightCount / totalCount).toFixed(2) * 100
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .el-descriptions__table td {
  border-bottom: unset !important;
}
</style>
