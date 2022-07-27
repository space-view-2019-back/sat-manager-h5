<template>
  <div id="mission-plan-card">
    <v-card ref="cardComponent" :card="cardOptions">
      <div class="table-container" :style="{
        width: cardOptions.width - 2 * cardOptions.padding + 'px',
        height: cardOptions.height - 2 * cardOptions.padding + 'px'
        }">
        <table style="width: 100%">
          <thead>
          <tr>
            <th>时间</th>
            <th>站点</th>
            <th>卫星</th>
            <th>类型</th>
            <th>状态</th>
          </tr>
          </thead>
          <tbody id="mission-table">
          <tr v-for="(item, key) in missionList" :name="item.state" :key="key"
              :class="{'current-mission':item.state === '正在过境'}">
            <td>{{ item.startTime }}</td>
            <td>{{ item.station }}</td>
            <td>{{ item.satellite }}</td>
            <td>{{ item.type }}</td>
            <td>{{ item.state }}</td>
          </tr>
          </tbody>
        </table>
      </div>
    </v-card>
  </div>
</template>

<script>
import dateUtil from '../../../utils/dateUtil'
import TaskPlanModel from '../../../api/sat-basic/TaskPlanModel'
import Card from './common/Card'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  name: 'MissionPlanCard',
  props: {
    subscribeSatelliteIds: {
      type: Array
    }
  },
  components: {
    'v-card': Card
  },
  data () {
    return {
      cardOptions: {
        title: '任务计划',
        desc: 'Recent Mission Plan',
        width: 400,
        padding: 10
      },
      missionList: [],
      isPassing: false
    }
  },
  mounted () {
    this.getScreenSize()
    this.checkMissionTime()
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = this.innerWidth * 0.25
      this.cardOptions.height = this.innerHeight * 0.2
    },
    async getMissionList (satelliteId) {
      let startTime = dateUtil.getCurrentTime()
      let endTime = dateUtil.formatByDefault(dateUtil.plusDay(new Date(startTime), 1))
      let missionType = null
      let stationId = null
      let promise = await TaskPlanModel.getPlansByCondition(satelliteId, missionType, startTime, endTime, stationId)
      let res = promise.data.info
      let _this = this
      res.forEach(function (item) {
        let obj = {
          startTime: item.scheduledStartTime,
          endTime: item.scheduledEndTime,
          station: item.receiveStation.name,
          satellite: item.satellite.enName,
          type: item.taskType === 2 ? '数传' : '测控',
          state: '未过境'
        }
        _this.missionList.push(obj)
      })
      this.msgSort()
      this.checkMissionTime()
    },
    msgSort () {
      this.missionList = this.missionList.sort((a, b) => {
        let t1 = new Date(a.startTime)
        let t2 = new Date(b.startTime)
        return t1 - t2
      })
    },
    checkMissionTime () {
      let startTime = null
      let endTime = null
      let missionList = this.missionList
      if (missionList.length > 0) {
        for (let i = 0; i < missionList.length; i++) {
          startTime = new Date(missionList[i].startTime)
          endTime = new Date(missionList[i].endTime)
          const now = new Date()
          let startFlag = (now - startTime) > 0
          let endFlag = (now - endTime) > 0
          if (startFlag && !endFlag) {
            missionList[i].state = '正在过境'
          }
          if (startFlag && endFlag) {
            missionList[i].state = '已过境'
            this.missionList.splice(i, 1)
            i-- // 否则会跳一位
          }
        }
      }
      setTimeout(() => {
        this.checkMissionTime()
      }, 5000)
    }
  },
  watch: {
    subscribeSatelliteIds: {
      deep: true,
      handler: function (satelliteIds) {
        let _this = this
        satelliteIds.forEach(function (satelliteId) {
          _this.getMissionList(satelliteId)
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
#mission-plan-card {
  position: relative;
}

.table-container {
  overflow: scroll;
  font-size: 0.8rem;
  -webkit-overflow-scrolling: touch;
}

tbody tr:hover {
  background-color: #4894EB;
}

tbody tr > td {
  line-height: 30px;
  text-align: left;
  padding: 0 10px;
}

/* 表头固定 */
thead tr > th {
  padding: 0 10px;
  line-height: 2rem;
  text-align: left;
  background-color: black;
  position: sticky;
  top: 0;
  z-index: 2;
}

.current-mission {
  background-color: #137ef3;
  -webkit-animation: blink 1s infinite; /* Safari 4+ */
  -moz-animation: blink 1s infinite; /* Fx 5+ */
  -o-animation: blink 1s infinite; /* Opera 12+ */
  animation: blink 1s infinite; /* IE 10+, Fx 29+ */
}

@keyframes blink {
  50% {
    background-color: transparent;
  }
}
</style>
