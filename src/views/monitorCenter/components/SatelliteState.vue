<template>
  <div id="satellite-state-card">
    <v-card ref="cardComponent" :card="cardOptions">
      <div class="table-container" :style="{
        width: cardOptions.width - 2 * cardOptions.padding + 'px'
        }">
        <!-- 卫星选择 -->
        <div class="satellite-select-container">
          <el-select v-model="satelliteSelect.currentSelected"
                     @change="onSatelliteChange" placeholder="">
            <el-option
              v-for="item in satelliteSelect.options"
              :key="item.id"
              :label="item.cnName"
              :value="item.id">
            </el-option>
          </el-select>
        </div>

        <div class="key-telemetry">
          <div class="item" v-for="item in satelliteSelect.currentSelectedObj.svgParamDetails" :key="item.id">
            <svg class="icon" aria-hidden="true">
              <use :xlink:href="item.icon"/>
            </svg>
            <span>{{ item.desc }}</span>
          </div>
        </div>

        <div class="on-equipment">
          <div class="title">关键单机当班状态</div>
          <div class="content">
            <div class="item" v-for="item in watchedParamDetails" :key="item.id">
              <span>{{ item.param.paraName }}：</span>
              <span>{{ item.paramValueDetail }}</span>
            </div>
          </div>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script>
import Snap from 'snapsvg-cjs'
import Card from './common/Card'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  name: 'SatelliteState',
  components: {
    'v-card': Card
  },
  data () {
    return {
      cardOptions: {
        title: '卫星状态',
        desc: 'Satellite State',
        width: 300,
        height: 800,
        padding: 10
      },
      time: 0,
      sunLightValue: 100,
      batteryState: {
        id: '#icondianchizu',
        x: 100,
        y: 300,
        width: 850,
        height: 550,
        rectangle: null,
        value: 50 // 电池百分比
      },
      storageValue: 25,
      satelliteSelect: {
        options: [{
          id: '9',
          cnName: '海丝二号',
          enName: 'XMU1',
          catalogNumber: '48840',
          stationCatalogNumber: '48840',
          labelName: 'XMU-1',
          status: true,
          launchTime: '2021-06-11 11:15:43',
          constellationId: '1',
          alias: 'XMU-1',
          constellation: '微景星座',
          stationCount: '0',
          robotCount: '0',
          svgParamDetails: [{
            id: 1,
            type: 1,
            desc: '数传压缩固存',
            paramCodes: ['SC019', 'SC027'],
            expression: 'SC019/(SC027>SC019?SC027:(SC027+3799))',
            value: 0,
            icon: '#iconcunchu'
          }, {
            id: 2,
            type: 2,
            desc: '卫星光照条件',
            paramCodes: ['ZA004'],
            iconOptions: {
              0: '#iconsun',
              1: '#iconshadow'
            }
          }],
          watchedParams: ['XS001', 'XS003', 'XS006', 'XS007']
        }, {
          id: '8',
          cnName: '气象探测试验卫星',
          enName: 'QX1',
          catalogNumber: '46355',
          stationCatalogNumber: '46355',
          labelName: '气象探测试验卫星',
          status: false,
          launchTime: '2021-06-03 17:38:01',
          constellationId: '3',
          alias: 'QX-1',
          constellation: '气象星座',
          stationCount: '0',
          robotCount: '0',
          svgParamDetails: [{
            id: 1,
            type: 1,
            desc: '数传压缩固存',
            paramCodes: ['SC019', 'SC027'],
            expression: 'SC019/(SC027>SC019?SC027:(SC027+3799))',
            value: 0,
            icon: '#iconcunchu'
          }, {
            id: 2,
            type: 2,
            desc: '卫星光照条件',
            paramCodes: ['ZA004'],
            iconOptions: {
              0: '#iconsun',
              1: '#iconshadow'
            }
          }],
          watchedParams: ['XS001', 'XS003', 'XS006', 'XS007']
        }],
        currentSelected: '8',
        currentSelectedObj: {
          id: '9',
          cnName: '海丝二号',
          enName: 'XMU1',
          catalogNumber: '48840',
          stationCatalogNumber: '48840',
          labelName: 'XMU-1',
          status: true,
          launchTime: '2021-06-11 11:15:43',
          constellationId: '1',
          alias: 'XMU-1',
          constellation: '微景星座',
          stationCount: '0',
          robotCount: '0',
          /**
           * 以SVG形式展示的参数
           * type：1-百分比类型 2-状态类型
           */
          svgParamDetails: [{
            id: 1,
            type: 1,
            desc: '数传压缩固存',
            paramCodes: ['SC019', 'SC027'],
            expression: 'SC019/(SC027>SC019?SC027:(SC027+3799))',
            value: 0,
            icon: '#iconcunchu'
          }, {
            id: 2,
            type: 2,
            desc: '卫星光照条件',
            paramCodes: ['ZA004'],
            iconOptions: {
              0: '#iconsun',
              1: '#iconshadow'
            }
          }],
          watchedParams: ['XS056', 'XS100', 'NS125']
        }
      },
      watchedParamDetails: []
    }
  },
  mounted () {
    this.getScreenSize()
    // 获取默认监视参数的最新状态
    this.getWatchedParamDetails()
    // 需要等待Iconfont图标渲染完成
    this.$nextTick(() => {
      setTimeout(() => {
        // this.initDataStorage()
        // this.initBattery()
        this.updateSvgParamDetails()
        // 等待调用card子组件的方法绘制背景框svg
        this.$refs.cardComponent.generateSvg()
      }, 1000)
    })
  },
  methods: {
    onSatelliteChange (currentVal) {
      this.satelliteSelect.currentSelectedObj = this.satelliteSelect.options.find(item => {
        return item.id === currentVal.id
      })
      this.getWatchedParamDetails()
    },
    async getWatchedParamDetails () {
      let {
        id,
        watchedParams
      } = this.satelliteSelect.currentSelectedObj
      let promise = await ParamDataModel.queryLatest(id, watchedParams)
      this.watchedParamDetails = promise.data.info
    },
    getScreenSize () {
      this.cardOptions.width = this.innerWidth * 0.25
      this.cardOptions.height = this.innerHeight * 0.8
    },
    updateSvgParamDetails () {
      const satelliteId = this.satelliteSelect.currentSelectedObj.id
      this.satelliteSelect.currentSelectedObj.svgParamDetails.forEach(async (item) => {
        let {
          type,
          paramCodes,
          expression,
          iconOptions
        } = item
        let promise = null
        let paramCodeBParamMap = null
        switch (type) {
          case 1: {
            promise = await ParamDataModel.queryLatest(satelliteId, paramCodes)
            paramCodeBParamMap = promise.data.info
            let tempExpression = expression
            paramCodes.forEach(paramCode => {
              tempExpression = tempExpression.replaceAll(paramCode, paramCodeBParamMap[paramCode].paramValue)
            })
            // eslint-disable-next-line no-eval
            // let value = eval(tempExpression)
            // 强制重新渲染
            item.id = this.$fun.getUUID()
          }
            break
          case 2:
            promise = await ParamDataModel.queryLatest(satelliteId, paramCodes)
            paramCodeBParamMap = promise.data.info
            item.icon = iconOptions[paramCodeBParamMap[item.paramCodes[0]].paramValue]
            // 强制重新渲染
            item.id = this.$fun.getUUID()
            break
          default: {
            // do nothing
          }
        }
      })
    },
    initBattery () {
      let {
        id,
        x,
        y,
        width,
        height,
        value,
        rectangle
      } = this.batteryState
      const snap = Snap(id)
      let batteryValue = (1 - value / 100) * height
      rectangle = snap.rect({
        x: x,
        y: y,
        width: width,
        height: batteryValue,
        fill: '#000',
        fillOpacity: 1
      })
      let rect = snap.rect({
        x: x,
        y: y,
        width: width,
        height: height,
        fill: '#fff',
        fillOpacity: 1
      })
      snap.add(rectangle, rect)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
#satellite-state-card {
  position: relative;
}

.satellite-select-container {
  ::v-deep .el-select {
    input {
      background: transparent;
      border: none;
      color: white;
      text-align: left;
      width: 162px;
    }
  }
}

::v-deep .icon {
  width: 50px;
  height: 50px;
  vertical-align: middle;
  overflow: hidden;
  z-index: 10;
}

/* SVG形式展示的参数状态 */
.key-telemetry {
  display: flex;
  justify-content: space-between;

  .item {
    padding: 10px 0;
    margin-top: 10px;
    height: 100px;
    width: 100px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    align-items: center;
  }
}

/* 关键单机当班状态 */
.on-equipment {
  padding: 5px;

  .title {
    font-size: 15px;
    font-weight: bold;
    margin: 10px 0;
  }

  .content {
    display: flex;
    flex-wrap: wrap;
    .item {
      width: 50%;
    }
  }
}
</style>
