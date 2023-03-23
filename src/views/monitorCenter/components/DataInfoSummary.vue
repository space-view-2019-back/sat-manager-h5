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
              <el-progress :percentage="showLength" :stroke-width="14" :text-inside="true"
                           color="#409eff"></el-progress>
            </el-col>
          </el-row>
        </div>
        <div class="data-push-progress">
          <el-row>
            <el-col :span="8">
              数传数据推送进度
            </el-col>
            <el-col :span="16">
              <el-progress :percentage="showLength" :stroke-width="14" :text-inside="true"
                           color="#409eff"></el-progress>
            </el-col>
          </el-row>
        </div>
        <div class="data-accumulate-size">
          <el-row align="middle" type="flex">
            <el-col :span="8">
              累计接收数据
            </el-col>
            <el-col :span="6" class="data-size-number">
              0
            </el-col>
            <el-col :span="6" class="data-size-unit">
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
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'
import heightMinix from 'utils/heightMinix'
import moment from 'moment'

export default {
  mixins: [heightMinix],
  name: 'DataInfoSummary',
  components: {
    'v-card': Card
  },
  props: {
    subscribeSatelliteIds: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  watch: {
    subscribeSatelliteIds (newData = []) {
      console.log(newData)
      if (newData.length > 0) {
        this.getData(newData)
      }
    }
  },
  data () {
    return {
      cardOptions: {
        title: '数据接收统计',
        desc: 'Data Transmission Info Summary',
        width: 400,
        height: 300,
        padding: 10
      },
      showLength: 0
    }
  },
  mounted () {
    this.getScreenSize()
    // 调用card子组件的方法绘制背景框svg
    this.$refs.cardComponent.generateSvg()
  },
  methods: {
    getScreenSize () {
      this.cardOptions.width = this.innerWidth * 0.25
      this.cardOptions.height = this.innerHeight * 0.2
    },
    async getData (ids) {
      let arr = []
      // 取当前时间和后12小时
      const date1 = moment().format('YYYY-MM-DD HH:mm:ss')
      const date2 = moment().subtract(-12, 'hours').format('YYYY-MM-DD HH:mm:ss')
      for (let i = 0; i < ids.length; i++) {
        const data = {
          dataTransmissionTask: {
            satelliteId: ids[i],
            scheduledStartTime: date1,
            scheduledEndTime: date2
          },
          page: {
            size: 100,
            current: 1
          }
        }
        const res = await DataTransmissionTaskModel.listPaging(data)
        const { data: { info: { records = [] } } } = res
        if (records.length > 0) {
          arr = [...arr, ...records]
        }
      }
      const length = arr.length
      let num = 0
      if (length > 0) {
        arr.forEach(v => {
          if (v?.datFileQualityDetail) {
            num += 1
          }
        })
      }
      if (length > 0 && num > 0) {
        this.showLength = Math.round(num / length * 10000) / 100.00
        console.log(this.showLength)
      }
      // 获取当前已经推送的数量
    }
  }
}
</script>

<style scoped lang="scss">
#data-info-summary-card {
  position: relative;
  top: 50px;
}

::v-deep .el-progress {
  width: calc(100% - 35px);
}

.table-container {
  width: 100%;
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

::v-deep .el-progress-bar__outer, ::v-deep .el-progress-bar__inner {
  border-radius: 0;
}

</style>
