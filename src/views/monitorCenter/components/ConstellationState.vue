<template>
  <div id="constellation-state-card">
    <v-card :card="cardOptions">
        <div class="table-container">
          <el-row type="flex" align="middle">
            <el-col :span="24">
              <div class="state-msg-wrapper">
                <div class="state-msg">
                  <i class="el-icon-alarm-clock"></i>
                  <span>XMU-1 在轨计时:</span>
                  <span class="on-orbit-time">
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ xmuOnOrbitTime.day }}</span>
                    <span>天</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ xmuOnOrbitTime.hour }}</span>
                    <span>时</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ xmuOnOrbitTime.min }}</span>
                    <span>分</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ xmuOnOrbitTime.sec }}</span>
                    <span>秒</span>
                  </span>
                </div>
                <div class="state-msg">
                  <i class="el-icon-alarm-clock"></i>
                  <span>YW-1 在轨计时:</span>
                  <span class="on-orbit-time">
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ ywOnOrbitTime.day }}</span>
                    <span>天</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ ywOnOrbitTime.hour }}</span>
                    <span>时</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ ywOnOrbitTime.min }}</span>
                    <span>分</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ ywOnOrbitTime.sec }}</span>
                    <span>秒</span>
                  </span>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
    </v-card>
  </div>
</template>

<script>
import Card from './common/Card'
export default {
  name: 'ConstellationState',
  components: {
    'v-card': Card
  },
  data () {
    return {
      cardOptions: {
        title: '在轨计时',
        desc: 'On Orbit Timing',
        width: 300,
        height: 300,
        padding: 10
      },
      percentage: 100,
      colors: [
        {
          color: '#f56c6c',
          percentage: 20
        },
        {
          color: '#e6a23c',
          percentage: 40
        },
        {
          color: '#5cb87a',
          percentage: 60
        },
        {
          color: '#1989fa',
          percentage: 80
        },
        {
          color: '#6f7ad3',
          percentage: 100
        }
      ],
      hour: 0,
      min: 0,
      sec: 0,
      satellite: 'XMU-1',
      end: new Date('2021-06-11 11:15:43'),
      ywStart: new Date('2021-06-11 11:16:15'),
      xmuStart: new Date('2021-06-11 11:15:43'),
      xmuOnOrbitTime: {
        day: '0',
        hour: '0',
        min: '00',
        sec: '00'
      },
      ywOnOrbitTime: {
        day: '0',
        hour: '0',
        min: '00',
        sec: '00'
      }
    }
  },
  mounted () {
    this.getScreenSize()
    this.countUp(this.xmuStart, this.xmuOnOrbitTime)
    this.countUp(this.ywStart, this.ywOnOrbitTime)
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = document.body.clientWidth * 0.3
      this.cardOptions.height = document.body.clientHeight * 0.15
    },
    dashboardData () {
      return '正常'
    },
    // 倒计时
    countdown () {
      let end = this.end
      const now = new Date()
      const millisecond = end - now
      // console.log(millisecond)
      if (millisecond < 0) {
        this.countUp()
      }
      let day = parseInt(millisecond / 1000 / 60 / 60 / 24)
      let hour = parseInt(millisecond / 1000 / 60 / 60 % 24)
      let min = parseInt(millisecond / 1000 / 60 % 60)
      let sec = parseInt(millisecond / 1000 % 60)
      this.day = day
      this.hour = hour > 9 ? hour : '0' + hour
      this.min = min > 9 ? min : '0' + min
      this.sec = sec > 9 ? sec : '0' + sec
      const that = this
      if (min >= 0 && sec >= 0) {
        if (min === 0 && sec === 0) {
          this.end = new Date('2021-06-11 11:16:15')
          this.satellite = 'YW-1'
          this.countdown()
        }
        setTimeout(function () {
          that.countdown()
        }, 1000)
      }
    },
    // 倒计时
    countUp (start, onOrbitTime) {
      const now = new Date()
      const millisecond = now - start
      // console.log(millisecond)
      if (millisecond < 0) {
        return
      }
      let day = parseInt(millisecond / 1000 / 60 / 60 / 24)
      let hour = parseInt(millisecond / 1000 / 60 / 60 % 24)
      let min = parseInt(millisecond / 1000 / 60 % 60)
      let sec = parseInt(millisecond / 1000 % 60)
      onOrbitTime.day = day > 9 ? day : '0' + day
      onOrbitTime.hour = hour > 9 ? hour : '0' + hour
      onOrbitTime.min = min > 9 ? min : '0' + min
      onOrbitTime.sec = sec > 9 ? sec : '0' + sec
      const that = this
      setTimeout(function () {
        that.countUp(start, onOrbitTime)
      }, 1000)
    }
  },
  computed: {
    // 初始化数据
  }
}
</script>

<style scoped>
#constellation-state-card {
  position: relative;
  top: 80px;
}
.table-container {
  font-size: 10px;
  background-color: transparent;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.state-msg-wrapper {
  line-height: 35px;
}

.state-msg > * {
  padding-right: 10px;
}

.on-orbit-time > span {
  padding-right: 3px;
}
</style>
