<template>
  <div>
    <el-descriptions
      v-for="item in plans"
      :key="item.id"
      :title="`${item.code}圈次详情`"
      :column="2">
      <el-descriptions-item label="预计开始时间">
        {{ item.scheduledStartTime }}
      </el-descriptions-item>
      <el-descriptions-item label="预计结束时间">
        {{ item.scheduledEndTime }}
      </el-descriptions-item>
      <el-descriptions-item label="遥测接收地面站">
        {{ item.receiveStation.name }}
      </el-descriptions-item>
      <el-descriptions-item label="指令发送地面站">
        {{ item.sendStation.name }}
      </el-descriptions-item>
      <el-descriptions-item :span="2" label="圈次进度">
        <el-progress
          :text-inside="true"
          :stroke-width="21"
          :percentage="getProgressPercentage(item)"
          :color="percentageColors"
          class="plan-progress"
        />
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script>
import dateUtil from 'utils/dateUtil'

export default {
  props: {
    plans: {
      type: Array
    }
  },
  data () {
    return {
      currentTime: null,
      percentageColors: [{
        color: '#5cb87a',
        percentage: 60
      }, {
        color: '#e6a23c',
        percentage: 80
      }, {
        color: '#f56c6c',
        percentage: 100
      }]
    }
  },
  async mounted () {
    /* 定期获取当前时间 */
    while (true) {
      this.currentTime = new Date()
      await this.$threadUtil.sleep(1000)
    }
  },
  methods: {},
  computed: {
    getProgressPercentage () {
      return (plan) => {
        if (!this.currentTime) {
          return 0
        }

        let {
          scheduledStartTime,
          scheduledEndTime
        } = plan
        /* 获取当前时间与预计开始时间的时间间隔 */
        let currentAndStartDuration = dateUtil.duration(scheduledStartTime, this.currentTime)
        if (currentAndStartDuration < 0) {
          // 尚未过境
          return 0
        }
        if (dateUtil.duration(scheduledEndTime, this.currentTime) > 0) {
          // 已出境
          return 100
        }

        // 过境中
        return Number((currentAndStartDuration / dateUtil.duration(scheduledStartTime, scheduledEndTime) * 100).toFixed(2))
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep td {
  border: unset !important;
}

::v-deep .el-descriptions {
  margin-bottom: 15px;
}

.plan-progress {
  margin-left: 10px;
  height: 30px;
  width: 600px
}
</style>
