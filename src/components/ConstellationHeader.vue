<template>
  <div>
    <el-card shadow="never" :body-style="{padding:'0px'}">
      <div class="constellation-header__chose-container">
        <div class="constellation-header__left-label">
          <p>星座:</p>
        </div>
        <div class="constellation-header__right-choices">
          <el-radio-group v-model="constellationSelect.selected"
                          v-for="item in constellationSelect.options" :key="item"
                          @change="onConstellationChange">
            <el-radio-button :label="item"/>
          </el-radio-group>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" :body-style="{padding:'0px'}">
      <div class="constellation-header__chose-container">
        <div class="constellation-header__left-label">
          <p>卫星:</p>
        </div>
        <div class="constellation-header__right-choices">
          <el-radio-group v-model="satelliteSelect.selected" :key="item.id"
                          v-for="item in satelliteSelect.options"
                          @change="onSatelliteChange">
            <el-radio-button :label="`${item.cnName}(${item.alias})`"/>
          </el-radio-group>
        </div>
      </div>
    </el-card>
  </div>
</template>
<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'

export default {
  data () {
    return {
      /**
       * key-星座名称 value-星座下包含的卫星对象
       */
      constellationNameSatellitesMap: {},
      /**
       * 星座选择
       */
      constellationSelect: {
        options: [],
        selected: ''
      },
      /**
       * 卫星选择
       */
      satelliteSelect: {
        options: [],
        selected: ''
      }
    }
  },
  created () {
    this.getConstellationAndSatellite()
  },
  methods: {
    async getConstellationAndSatellite () {
      let res = await SatelliteModel.getConstellationAndSatellite()
      let data = res.data.info
      this.constellationNameSatellitesMap = data
      /* 星座选择对象赋值 */
      const constellationNames = Object.keys(data)
      const defaultConstellationName = constellationNames[0]
      this.constellationSelect = {
        options: constellationNames,
        selected: defaultConstellationName
      }
      /* 卫星选择对象赋值 */
      this.onConstellationChange()
    },
    onConstellationChange () {
      /* 卫星选择对象赋值 */
      let satellites = this.constellationNameSatellitesMap[this.constellationSelect.selected]
      const satSelectLabel = `${satellites[0].cnName}(${satellites[0].alias})`
      this.satelliteSelect = {
        options: satellites,
        selected: satSelectLabel
      }
      this.onSatelliteChange(satSelectLabel)
    },
    onSatelliteChange (label) {
      let nameEndIndex = label.indexOf('(')
      let satelliteName = label.substr(0, nameEndIndex)
      let satellite = this.satelliteSelect.options.filter(item => {
        return item.cnName === satelliteName
      })[0]
      this.$emit('onSatelliteChange', satellite)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.constellation-header {
  /* 星座与卫星选择 */
  &__chose-container {
    display: flex;

    .constellation-header {
      /* 左侧标签 */
      &__left-label {
        background-color: rgb(248, 248, 248);
        width: 5vw;
        min-width: 60px;

        p {
          color: #515a6e;
          margin-left: 10%;
          margin-top: 8%;
          vertical-align: middle;
          font-size: 13px;
          font-weight: 600;
        }
      }

      /* 右侧选项 */
      &__right-choices {
        display: flex;
        flex-wrap: nowrap;
        padding: 10px 30px 10px 30px;

        span {
          font-size: 11px;
          border: none !important;
          width: 200px;
        }
      }
    }
  }
}
</style>
