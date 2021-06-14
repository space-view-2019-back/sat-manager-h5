<template>
  <div id="satellite-state-card">
    <div class="box-card">
      <div class="card-title-wrapper">
        <span class="card-title">卫星状态</span>
        <span class="card-title-desc">Satellite State</span>
      </div>
      <div class="box-all">
        <div class="table-container">
          <div class="sat-select">
            <span class="dropdown-select" @click="isShowOptions=!isShowOptions">{{ activeSat.name }}<i
              :class="isShowOptions? 'el-icon-arrow-up': 'el-icon-arrow-down'"></i></span>
            <div class="dropdown-select-options" v-if="isShowOptions">
              <span v-for="(item, index) in satOptions" :key="index">{{ item.name }}</span>
            </div>
          </div>
          <div class="key-telemetry">
            <div class="data-storage">
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#iconcunchu"></use>
              </svg>
              <span>数传压缩固存</span>
            </div>
            <div class="sat-battery">
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#icondianchizu"></use>
              </svg>
              <span>蓄电池放电深度</span>
            </div>
            <div class="sat-light">
              <svg class="icon" aria-hidden="true">
                <use xlink:href="#iconguangfu"></use>
              </svg>
              <span>卫星光照条件</span>
            </div>
          </div>
          <div class="on-equipment">
            <div class="on-equipment-title">关键单机当班状态</div>
            <el-row>
              <el-col :span="12">
                <div class="on-equipment-item"><span>星载计算机：</span><span>A 机</span></div>
                <div class="on-equipment-item"><span>动量轮：</span><span>XYZ</span></div>
              </el-col>
              <el-col :span="12">
                <div class="on-equipment-item"><span>GNSS：</span><span>A 机</span></div>
                <div class="on-equipment-item"><span>测控：</span><span>USB A机</span></div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
      <div class="box-foot">
      </div>
    </div>
  </div>
</template>

<script>
import Snap from 'snapsvg-cjs'

export default {
  name: 'SatelliteState',
  data () {
    return {
      time: 0,
      sunLightValue: 100,
      batteryValue: 30,
      storageValue: 25,
      isShowOptions: false,
      activeSat: {
        name: '仰望一号',
        id: '111'
      },
      satOptions: [
      ]
    }
  },
  mounted () {
    // 需要等待Iconfont图标渲染完成
    this.$nextTick(() => {
      setTimeout(() => {
        this.initBattery()
        this.initDataStorage()
        this.initSatLight()
      }, 1000)
    })
  },
  methods: {
    initSatLight () {
      let s = Snap('#iconguangfu')
      this.sunIcon = s.group(s.path('M705.163636 293.329455a29.090909 29.090909 0 0 1 0-41.099637L787.549091 169.890909a29.090909 29.090909 0 0 1 41.099636 0l25.972364 25.925818a29.090909 29.090909 0 0 1 0 41.146182L772.282182 319.301818a29.090909 29.090909 0 0 1-41.146182 0l-25.925818-25.972363zM803.281455 495.336727a29.090909 29.090909 0 0 1 29.137454-29.090909h116.317091c16.058182 0 29.044364 13.032727 29.044364 29.044364v34.071273c0 16.058182-13.032727 29.090909-29.044364 29.090909h-116.317091a29.090909 29.090909 0 0 1-29.044364-29.090909l-0.09309-33.978182zM466.385455 75.682909c0-16.058182 13.032727-29.090909 29.090909-29.090909h34.629818c16.058182 0 29.044364 13.032727 29.044363 29.090909v116.270546c0 16.058182-13.032727 29.044364-29.044363 29.090909h-34.629818a29.090909 29.090909 0 0 1-29.090909-29.090909V75.682909zM697.530182 779.403636c-11.357091-11.357091-13.172364-27.927273-4.096-37.050181l32.907636-32.907637c9.076364-9.076364 25.646545-7.261091 37.050182 4.096l82.245818 82.292364c11.357091 11.357091 13.218909 27.927273 4.142546 37.050182l-32.907637 32.907636c-9.122909 9.076364-25.693091 7.214545-37.050182-4.142545l-82.292363-82.245819zM162.722909 244.549818c-11.357091-11.357091-13.218909-27.927273-4.142545-37.003636l32.954181-32.907637c9.076364-9.122909 25.6-7.261091 37.003637 4.096l82.292363 82.292364c11.357091 11.357091 13.172364 27.927273 4.096 37.003636l-32.907636 32.907637c-9.076364 9.076364-25.646545 7.261091-37.003636-4.096L162.722909 244.549818zM47.010909 494.638545c0-16.058182 12.986182-29.044364 29.044364-29.090909l116.363636-0.093091c16.058182 0 29.090909 13.032727 29.090909 29.09091v34.629818a29.090909 29.090909 0 0 1-29.137454 29.090909H76.101818a29.090909 29.090909 0 0 1-29.090909-29.044364v-34.583273zM466.292364 832.046545a29.090909 29.090909 0 0 1 29.137454-29.137454h33.652364c16.058182 0 29.044364 13.032727 29.090909 29.090909v116.270545c0 16.058182-13.032727 29.090909-29.090909 29.09091h-33.652364a29.090909 29.090909 0 0 1-29.090909-29.09091v-116.224zM170.356364 828.183273a29.090909 29.090909 0 0 1 0-41.146182l82.292363-82.292364a29.090909 29.090909 0 0 1 41.146182 0l26.205091 26.205091a29.090909 29.090909 0 0 1 0 41.146182l-82.292364 82.292364a29.090909 29.090909 0 0 1-41.146181 0l-26.205091-26.205091z'),
        s.path('M512 279.272727a232.727273 232.727273 0 1 1 0 465.454546 232.727273 232.727273 0 0 1 0-465.454546z m0 93.090909a139.636364 139.636364 0 1 0 0 279.272728 139.636364 139.636364 0 0 0 0-279.272728z')
      )
      this.sunIcon.attr({
        stroke: '#ef0606'
      })
      s.add(this.sunIcon)
      // this.sunPath = s.path('m126.5,344.453125c42,-192 121,-252 212,-291c91,-39 236,-48 235.5,-48.453125')
    },
    updateSatLight (oldVal, newVal) {
      Snap.animate(oldVal, newVal, function (val) {
        let point = Snap.path.getPointAtLength(this.sunPath, val)
        let m = new Snap.Matrix()
        m.translate(point.x, point.y)
        this.sunIcon.transform(m)
      })
    },
    initBattery () {
      let s = Snap('#icondianchizu')
      this.batteryRect = s.rect({ x: 100, y: 300, width: 850, height: this.batteryValue / 100 * 550, fill: '#000', fillOpacity: 0.8 })
      let rect = s.rect({ x: 100, y: 300, width: 850, height: 550, fill: '#fff', fillOpacity: 0.8 })
      s.add(this.batteryRect, rect)
    },
    updateBattery (val) {
      this.batteryRect.animate({
        x: 100,
        y: 300,
        width: 850,
        height: val / 100 * 550,
        fill: '#000',
        fillOpacity: 0.8
      }, 1000)
    },
    initDataStorage () {
      let s = Snap('#iconcunchu')
      this.storageRect = s.rect({ x: 140, y: 170, width: 740, height: this.storageValue / 100 * 720, fill: '#000', fillOpacity: 0.8 })
      let rect = s.rect({ x: 140, y: 170, width: 740, height: 720, fill: '#fff', fillOpacity: 0.8 })
      s.add(this.storageRect, rect)
    },
    updateDataStorage (val) {
      this.storageRect.animate({
        x: 140,
        y: 170,
        width: 740,
        height: val / 100 * 720,
        fill: '#000',
        fillOpacity: 0.8
      }, 1000)
    }
  },
  watch: {
    batteryValue: function (val) {
      this.updateBattery(val)
    },
    storageValue: function (val) {
      this.updateDataStorage(val)
    }
    // sunLightValue: function (val) {
    //   this.updateSatLight(val * 4)
    // }
  }
}
</script>

<style scoped>
#satellite-state-card {
  position: relative;
  top: 80px;
}

.box-card {
  background: transparent;
  border: none;
  color: white;
}

.card-title {
  font-weight: bold;
  font-size: 21px;
  margin-right: 10px;
}

.card-title-wrapper {
  margin: 10px 0 15px 10px;
}

.box-all {
  border: 1px solid rgba(99, 160, 246, 0.5);
  position: relative;
}

.box-all:before {
  position: absolute;
  width: 10px;
  height: 10px;
  content: "";
  border-top: 3px solid #4894EB;
  border-left: 3px solid #4894EB;
  left: -1px;
  top: -2px;
  z-index: 10;
}

.box-all:after {
  position: absolute;
  width: 10px;
  height: 10px;
  content: "";
  border-top: 3px solid #4894EB;
  border-right: 3px solid #4894EB;
  right: -2px;
  z-index: 10;
  top: -2px;
}

.box-foot:before {
  position: absolute;
  width: 10px;
  height: 10px;
  content: "";
  border-bottom: 3px solid #4894EB;
  bottom: -1px;
  z-index: 10;
  border-left: 3px solid #4894EB;
  left: 1px;
}

.box-foot:after {
  position: absolute;
  width: 10px;
  height: 10px;
  content: "";
  border-bottom: 3px solid #4894EB;
  bottom: -1px;
  z-index: 10;
  border-right: 3px solid #4894EB;
  right: -2px;
}

.box-foot {
  position: absolute;
  bottom: 0;
  width: 100%;
  left: -1px;
}

.table-container {
  width: 400px;
  height: 28vh;
  background-color: transparent;
  padding: 10px;
}

.dropdown-select {
  padding-left: 5px;
  min-width: 20%;
  cursor: pointer;
  user-select: none;
}

.dropdown-select > * {
  padding-left: 5px;
}

.dropdown-select-options {
  width: 20%;
  padding: 5px;
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  user-select: none;
}

/deep/ .icon {
  width: 50px;
  height: 50px;
  vertical-align: middle;
  overflow: hidden;
  z-index: 10;
}

.key-telemetry {
  display: flex;
  justify-content: space-between;
}

.data-storage, .sat-battery, .sat-light {
  padding: 10px 0;
  margin-top: 10px;
  height: 100px;
  width: 100px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  align-items: center;
}
.on-equipment {
  padding: 5px;
}
.on-equipment-title {
  font-size: 15px;
  font-weight: bold;
  margin: 10px 0;
}
.on-equipment-item > * {
  line-height: 30px;
  margin-right: 5px;
}
</style>

<!--<template>-->
<!--  <div id="param-curve-card">-->
<!--    <div class="box-card">-->
<!--      <div class="card-title-wrapper">-->
<!--        <span class="card-title">关键参数曲线</span>-->
<!--        <span class="card-title-desc">Satellite Param Curves</span>-->
<!--      </div>-->
<!--      <div class="box-all">-->
<!--        <div class="table-container">-->
<!--          <div id="param-curve"></div>-->
<!--        </div>-->
<!--      </div>-->
<!--      <div class="box-foot">-->
<!--      </div>-->
<!--    </div>-->
<!--  </div>-->
<!--</template>-->

<!--<script>-->
<!--export default {-->
<!--  name: 'ParamCurve',-->
<!--  data () {-->
<!--    return {-->
<!--      paramCurveOption: {-->
<!--        // title: {-->
<!--        //   text: 'Step Line'-->
<!--        // },-->
<!--        tooltip: {-->
<!--          trigger: 'axis'-->
<!--        },-->
<!--        legend: {-->
<!--          data: ['Step Start', 'Step Middle', 'Step End']-->
<!--        },-->
<!--        grid: {-->
<!--          left: '3%',-->
<!--          right: '4%',-->
<!--          bottom: '3%',-->
<!--          containLabel: true-->
<!--        },-->
<!--        toolbox: {-->
<!--          feature: {-->
<!--            saveAsImage: {}-->
<!--          }-->
<!--        },-->
<!--        xAxis: {-->
<!--          type: 'category',-->
<!--          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']-->
<!--        },-->
<!--        yAxis: {-->
<!--          type: 'value'-->
<!--        },-->
<!--        series: [-->
<!--          {-->
<!--            name: 'Step Start',-->
<!--            type: 'line',-->
<!--            step: 'start',-->
<!--            data: [120, 132, 101, 134, 90, 230, 210]-->
<!--          },-->
<!--          {-->
<!--            name: 'Step Middle',-->
<!--            type: 'line',-->
<!--            step: 'middle',-->
<!--            data: [220, 282, 201, 234, 290, 430, 410]-->
<!--          },-->
<!--          {-->
<!--            name: 'Step End',-->
<!--            type: 'line',-->
<!--            step: 'end',-->
<!--            data: [450, 432, 401, 454, 590, 530, 510]-->
<!--          }-->
<!--        ]-->
<!--      }-->
<!--    }-->
<!--  },-->
<!--  mounted () {-->
<!--    // this.initParamCurve()-->
<!--  },-->
<!--  methods: {-->
<!--  }-->
<!--}-->
<!--</script>-->

<!--<style scoped>-->
<!--#param-curve-card {-->
<!--  position: relative;-->
<!--  top: 80px;-->
<!--}-->

<!--.box-card {-->
<!--  background: transparent;-->
<!--  border: none;-->
<!--  color: white;-->
<!--}-->

<!--.card-title {-->
<!--  font-weight: bold;-->
<!--  font-size: 21px;-->
<!--  margin-right: 10px;-->
<!--}-->

<!--.card-title-wrapper {-->
<!--  margin: 10px 0 15px 10px;-->
<!--}-->

<!--.box-all {-->
<!--  border: 1px solid rgba(99, 160, 246, 0.5);-->
<!--  position: relative;-->
<!--}-->

<!--.box-all:before {-->
<!--  position: absolute;-->
<!--  width: 10px;-->
<!--  height: 10px;-->
<!--  content: "";-->
<!--  border-top: 3px solid #4894EB;-->
<!--  border-left: 3px solid #4894EB;-->
<!--  left: -1px;-->
<!--  top: -2px;-->
<!--  z-index: 10;-->
<!--}-->

<!--.box-all:after {-->
<!--  position: absolute;-->
<!--  width: 10px;-->
<!--  height: 10px;-->
<!--  content: "";-->
<!--  border-top: 3px solid #4894EB;-->
<!--  border-right: 3px solid #4894EB;-->
<!--  right: -2px;-->
<!--  z-index: 10;-->
<!--  top: -2px;-->
<!--}-->

<!--.box-foot:before {-->
<!--  position: absolute;-->
<!--  width: 10px;-->
<!--  height: 10px;-->
<!--  content: "";-->
<!--  border-bottom: 3px solid #4894EB;-->
<!--  bottom: -1px;-->
<!--  z-index: 10;-->
<!--  border-left: 3px solid #4894EB;-->
<!--  left: 1px;-->
<!--}-->

<!--.box-foot:after {-->
<!--  position: absolute;-->
<!--  width: 10px;-->
<!--  height: 10px;-->
<!--  content: "";-->
<!--  border-bottom: 3px solid #4894EB;-->
<!--  bottom: -1px;-->
<!--  z-index: 10;-->
<!--  border-right: 3px solid #4894EB;-->
<!--  right: -2px;-->
<!--}-->

<!--.box-foot {-->
<!--  position: absolute;-->
<!--  bottom: 0;-->
<!--  width: 100%;-->
<!--  left: -1px;-->
<!--}-->

<!--.table-container {-->
<!--  width: 400px;-->
<!--  padding: 10px;-->
<!--  font-size: 10px;-->
<!--  background-color: transparent;-->
<!--  display: flex;-->
<!--  flex-direction: column;-->
<!--  justify-content: space-around;-->
<!--}-->
<!--#param-curve {-->
<!--  margin-top: 20px;-->
<!--  width: 380px;-->
<!--  height: 200px;-->
<!--  background: rgba(255,255,255,0.2);-->
<!--}-->
<!--</style>-->
