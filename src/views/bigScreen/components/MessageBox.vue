<template>
  <div class="message-box">
    <div class="time" v-if="keyInformation.time">{{ keyInformation.time }}</div>
    <div class="message" v-if="keyInformation.message">{{ keyInformation.message }}</div>
    <div class="station" v-if="keyInformation.station">
      站点：{{ keyInformation.station }}
    </div>
    <div class="start-time" v-if="keyInformation.startTime">
      开始时间：{{ keyInformation.startTime }}
    </div>
    <div class="end-time" v-if="keyInformation.endTime">
      结束时间：{{ keyInformation.endTime }}
    </div>
    <div class="duration" v-if="keyInformation.duration">
      时长(min)：{{ keyInformation.duration }}
    </div>
    <div class="max-elevation-angle" v-if="keyInformation.maxElevatioAngle">
      最高仰角(°)：{{ keyInformation.maxElevatioAngle }}
    </div>
    <div class="person" v-if="keyInformation.person">
      值班人员：{{ keyInformation.person }}
    </div>
  </div>
</template>

<script>
import { time } from 'echarts'
export default {
  props: {
    keyInformation: {
      type: Object,
      default: () => {
        return {
          time: 'dad',
          message: '',
          station: '',
          startTime: '',
          endTime: '',
          duration: '',
          maxElevatioAngle: '',
          person: '',
        }
      },
    },
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
$gray-color: #9ba3aa;
.message-box {
  color: #fff;
  margin-top: 12px;
  .time {
    color: $gray-color;
    font-size: 12px;
  }
}
</style>
