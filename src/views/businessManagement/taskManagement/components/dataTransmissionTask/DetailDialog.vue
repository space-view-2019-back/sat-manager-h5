<template>
  <el-dialog
    v-if="task && isVisible"
    width="90%"
    title="任务详情"
    v-loading="isLoading"
    element-loading-text="拼命加载中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.6)"
    :visible.sync="isVisible">

    <!-- 数传任务详情 -->
    <el-descriptions
      class="description"
      title="数传任务详情"
      :column="4">

      <!-- line1 -->
      <el-descriptions-item label="最低仰角">
        {{ task.minElevation }}
      </el-descriptions-item>
      <el-descriptions-item label="最高仰角">
        {{ task.maxElevation }}
      </el-descriptions-item>
      <el-descriptions-item label="实际开始时间">
        {{ task.actualStartTime || '无' }}
      </el-descriptions-item>
      <el-descriptions-item label="实际结束时间">
        {{ task.actualEndTime || '无' }}
      </el-descriptions-item>

      <!-- line2 -->
      <el-descriptions-item :span="4" label="值班日志">
        <span style="display:block; width:90%;"> {{ task.dutyLog }} </span>
      </el-descriptions-item>
      <el-descriptions-item :span="4" label="任务指令">
        <u-table :data="task.planInstructions" stripe empty-text="暂无数据..." size="small" beautifyTable
                 :border="false" show-body-overflow="tooltip" style="width: 70vw;">
          <u-table-column label="序号" type="index" align="center" width="50"/>
          <u-table-column label="指令名称" align="center" width="220" prop="description"/>
          <u-table-column label="指令内容" align="center" min-width="200" prop="content"/>
        </u-table>
      </el-descriptions-item>

    </el-descriptions>

    <!-- 数传数据详情 -->
    <div class="data-detail">
      <el-descriptions
        class="description"
        title="数传数据详情"
        :column="3">
        <el-descriptions-item v-if="task.datFilePath" :span="3" label="文件名">
          {{ task.datFilePath.substr(task.datFilePath.lastIndexOf('/') + 1) }}
        </el-descriptions-item>

        <el-descriptions-item v-if="task.datFilePath" :span="3" label="数传文件路径">
          {{ task.datFilePath }}
        </el-descriptions-item>

        <el-descriptions-item label="文件大小">
          {{ (task.datFileSize / 1024 / 1024).toFixed(2) }}MB
        </el-descriptions-item>
        <el-descriptions-item label="预计文件大小">
          {{ getScheduledFileSize(task) }}
        </el-descriptions-item>
        <el-descriptions-item label="接收率">
          {{ getAcceptanceRate(task) }}
        </el-descriptions-item>
        <el-descriptions-item label="总帧数量">
          {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).totalCount : '暂无' }}
        </el-descriptions-item>
        <el-descriptions-item label="正确帧数量">
          {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).rightCount : '暂无' }}
        </el-descriptions-item>
        <el-descriptions-item label="错误帧数量">
          {{ task.datFileQualityDetail ? JSON.parse(task.datFileQualityDetail).errorCount : '暂无' }}
        </el-descriptions-item>
        <el-descriptions-item label="处理情况">
          <span v-if="task.datFileParseFlag===enums.datFileParseFlag.NOT_HANDLE.value" style="color: darkred">
             {{ enums.datFileParseFlag.getLabelByValue(task.datFileParseFlag) }}
          </span>
          <span v-if="task.datFileParseFlag===enums.datFileParseFlag.HANDLING.value" style="color:dodgerblue">
             {{ enums.datFileParseFlag.getLabelByValue(task.datFileParseFlag) }}
          </span>
          <span v-if="task.datFileParseFlag===enums.datFileParseFlag.HANDLING_SUCCESS.value" style="color: green">
             {{ enums.datFileParseFlag.getLabelByValue(task.datFileParseFlag) }}
          </span>
          <span v-if="task.datFileParseFlag===enums.datFileParseFlag.HANDLING_ERROR.value" style="color: red">
            {{ enums.datFileParseFlag.getLabelByValue(task.datFileParseFlag) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="正确率">
          {{ task.datFileQualityDetail ? getDatFileQualityDetail(task.datFileQualityDetail) : '暂无' }}
        </el-descriptions-item>
      </el-descriptions>
      <QualityChart
        class="quality-chart"
        v-if="isVisible && task.datFileQualityDetail"
        :right-count="Number(JSON.parse(task.datFileQualityDetail).rightCount)"
        :error-count="Number(JSON.parse(task.datFileQualityDetail).errorCount)"/>
    </div>

    <div v-if="virtualChannelQuality">
      <div v-for="fileName in Object.keys(virtualChannelQuality)" :key="fileName">
        <div style="font-weight: bold;font-size: 16px">数传文件：{{ fileName }}</div>
        <div v-for="channelName in Object.keys(virtualChannelQuality[fileName])" :key="channelName">
          <channel-quality-chart
            :channel-name="channelName"
            :chart-data="virtualChannelQuality[fileName][channelName]"
          />
        </div>
      </div>
    </div>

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
        {{ task.station.longitude }}°
      </el-descriptions-item>
      <el-descriptions-item label="纬度">
        {{ task.station.latitude }}°
      </el-descriptions-item>
      <el-descriptions-item label="高程">
        {{ task.station.altitude }}m
      </el-descriptions-item>
      <el-descriptions-item label="天线口径">
        {{ task.station.antennaAperture }}°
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
        {{ task.telemetryPlan.maxElevation }}°
      </el-descriptions-item>
      <el-descriptions-item label="最低仰角">
        {{ task.telemetryPlan.minElevation }}°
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
  </el-dialog>
</template>

<script>
import enums from '../../enums/enums'
import QualityChart from '../common/QualityChart'
import ChannelQualityChart from './ChannelQualityChart'
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'

export default {
  components: {
    ChannelQualityChart,
    QualityChart
  },
  data () {
    return {
      isLoading: false,
      enums: enums,
      task: null,
      isVisible: false,
      virtualChannelQuality: null,
      second: 0, // 校正秒值
    }
  },
  methods: {
    /* 计算预计文件大小 */
    getScheduledFileSize (task) {
      if (task.scheduledDuration && task.codeRate) {
        return (task.scheduledDuration * task.codeRate * 0.125).toLocaleString() + 'MB'
      }
      return '未知'
    },
    /* 计算接受率（实际文件大小/预计文件大小） */
    getAcceptanceRate(task) {
      if (task.datFileSize && task.scheduledDuration && task.codeRate) {
        let scheduledFileSize = (task.scheduledDuration - this.second) * task.codeRate * 0.125
        let fileRate = task.datFileSize / 1024 / 1024 / scheduledFileSize
        let fileRateCorrect = fileRate > 1 ? 1 : fileRate
        return `${(fileRateCorrect * 100).toFixed(2)}%`
      }
      return '暂无'
    },
    async showDialog (task, second) {
      this.second = second
      this.task = task
      this.virtualChannelQuality = null
      this.isLoading = true
      this.isVisible = true
      await this.getVirtualChannelQuality(task.id)
      this.isLoading = false
    },
    getDatFileQualityDetail (datFileQualityDetail) {
      const {
        totalCount,
        rightCount
      } = JSON.parse(datFileQualityDetail)
      return (rightCount / totalCount).toFixed(4) * 100 + '%'
    },
    async getVirtualChannelQuality (taskId) {
      let promise = await DataTransmissionTaskModel.getVirtualChannelQuality(taskId)
      this.virtualChannelQuality = promise.data.info
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-dialog {
  margin-top: 5vh !important;
}

::v-deep .el-dialog__body {
  height: 80vh;
  padding: 20px 50px;
  overflow-y: scroll;
}

.el-descriptions {
  margin-bottom: 25px;

  ::v-deep .el-descriptions__table td {
    border-bottom: unset !important;
  }

  ::v-deep .el-descriptions-row {
    height: 50px;

    ::v-deep .el-descriptions-item__label {
      font-weight: bold;
    }
  }
}

/* 数传数据详情 */
.data-detail {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  .description {
    width: 75%;
  }

  .quality-chart {
    position: absolute;
    right: 5%;
    width: 30%;
  }
}
</style>
