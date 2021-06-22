<template>
  <div id="constellation-state-card">
    <v-card ref="cardComponent" :card="cardOptions">
      <div class="table-container">
        <el-row type="flex" align="middle">
          <el-col>
            <div class="state-msg-wrapper">
              <div class="state-msg" v-for="(item, index) in onOrbitSatelliteList" :key="index">
                <i class="el-icon-alarm-clock"></i>
                <span>{{ item.satelliteName }}在轨计时:</span>
                <span class="on-orbit-time">
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ item.countDay }}</span>
                    <span>天</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ item.countHour }}</span>
                    <span>时</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ item.countMin }}</span>
                    <span>分</span>
                    <span style="font-size: 25px; padding: 0 5px; font-weight: bold">{{ item.countSec }}</span>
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
import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  name: 'ConstellationState',
  components: {
    'v-card': Card
  },
  props: {
    subscribeSatelliteIds: {}
  },
  data () {
    return {
      cardOptions: {
        title: '在轨计时',
        desc: 'On Orbit Timing',
        width: 300,
        padding: 10
      },
      hasLaunchMission: true,
      launchCountDownOption: {
        launchTime: '',
        countDay: '00',
        countHour: '00',
        countMin: '00',
        countSec: '00'
      },
      onOrbitSatelliteList: []
    }
  },
  mounted () {
    this.getScreenSize()
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = document.body.clientWidth * 0.25
    },
    async getOnOrbitSatellites (satelliteId) {
      let promise = await SatelliteModel.getSatelliteInfo(satelliteId)
      let res = promise.data.info
      let satelliteObj = {
        satelliteName: res.cnName,
        launchTime: res.launchTime,
        countDay: '00',
        countHour: '00',
        countMin: '00',
        countSec: '00'
      }
      this.onOrbitSatelliteList.push(satelliteObj)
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
      let day = parseInt((millisecond / 1000 / 60 / 60 / 24).toString())
      let hour = parseInt((millisecond / 1000 / 60 / 60 % 24).toString())
      let min = parseInt((millisecond / 1000 / 60 % 60).toString())
      let sec = parseInt((millisecond / 1000 % 60).toString())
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
    countUp (onOrbitItem) {
      let start = new Date(onOrbitItem.launchTime)
      const now = new Date()
      const millisecond = now - start
      if (millisecond < 0) {
        return
      }
      let day = parseInt((millisecond / 1000 / 60 / 60 / 24).toString())
      let hour = parseInt((millisecond / 1000 / 60 / 60 % 24).toString())
      let min = parseInt((millisecond / 1000 / 60 % 60).toString())
      let sec = parseInt((millisecond / 1000 % 60).toString())
      onOrbitItem.countDay = day > 9 ? day : '0' + day
      onOrbitItem.countHour = hour > 9 ? hour : '0' + hour
      onOrbitItem.countMin = min > 9 ? min : '0' + min
      onOrbitItem.countSec = sec > 9 ? sec : '0' + sec
      const that = this
      setTimeout(function () {
        that.countUp(onOrbitItem)
      }, 1000)
    }
  },
  watch: {
    subscribeSatelliteIds: {
      deep: true,
      handler: function () {
        let _this = this
        _this.subscribeSatelliteIds.forEach((satelliteId) => {
          _this.getOnOrbitSatellites(satelliteId)
        })
      }
    },
    onOrbitSatelliteList: {
      handler: function () {
        let _this = this
        _this.onOrbitSatelliteList.forEach((item) => {
          _this.countUp(item)
        })
        this.$nextTick(() => {
          // 调用card子组件的方法绘制背景框svg
          this.$refs.cardComponent.generateSvg()
        })
      }
    }
  }
}
</script>

<style scoped>
#constellation-state-card {
  position: relative;
}

.table-container {
  font-size: 10px;
  background-color: transparent;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.state-msg > * {
  padding-right: 10px;
}

.on-orbit-time > span {
  padding-right: 3px;
}
</style>
