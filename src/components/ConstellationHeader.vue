<template>
  <div>
    <el-card :body-style="{padding:'0px'}" shadow="never">
      <div class="chose-container">
        <div class="left-label">
          <p>星座:</p>
        </div>

        <div class="right-choices" >
          <el-radio-group
            v-for="item in constellationSelect.options"
            :key="item"
            v-model="constellationSelect.selected"
            @change="onConstellationChange($event,true)">
            <el-radio-button :label="item"/>
          </el-radio-group>
        </div>
      </div>
    </el-card>

    <el-card :body-style="{padding:'0px'}" shadow="never">
      <div class="chose-container">
        <div class="left-label">
          <p>卫星:</p>
        </div>

        <div class="right-choices" >
          <el-radio-group
            v-for="(item,index) in satelliteSelect.options"
            :key="item.id"
            v-model="satelliteSelect.selected"
            @change="onSatelliteChange($event,satelliteSelect.options[index])">
            <el-radio-button :label="`${item.cnName}(${item.alias})`"/>
          </el-radio-group>
        </div>
      </div>
    </el-card>
    <slot name="extend"></slot>
  </div>
</template>
<script>
import UserModel from 'api/sat-basic/UserModel'

export default {
  props: ['satellite'],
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
        selected: '',
        selectedSatellite: null
      },
    }
  },
  async created () {
    await this.queryAuthedSatelliteGroup()
    this.recoverySatellite()
    this.$EventBus.$on('changeSatellite', (data) => {
      this.changeSatellite(data)
    })
  },
  methods: {
    /**
    * 设置当前卫星
    */
    changeSatellite(data) {
      this.onConstellationChange(data.constellation)
      setTimeout(() => {
        this.onSatelliteChange(`${data.labelName}(${data.alias})`, data)
      }, 10);
    },
    /**
     * 从SessionStorage中恢复当前所选卫星
     */
    recoverySatellite () {
      let satellite = this.satellite
      /* 如果satellite有值，判断当前页面是否有该星权限 */
      if (satellite) {
        let constellationSatellites = this.constellationNameSatellitesMap[satellite.constellationName]
        if (constellationSatellites) {
          let findItem = constellationSatellites.find(e => e.id === satellite.id)
          if (!findItem) {
            this.$toastUtil.showWarningMessage(`用户在"${this.$route.name}"页面无"${satellite.cnName}"卫星权限！`, 5000)
            satellite = constellationSatellites[0]
          }
        }
      }
      this.onConstellationChange(satellite && satellite.constellationName)
      this.$nextTick(() => {
        this.onSatelliteChange(null, satellite)
      })
    },
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup () {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      this.constellationNameSatellitesMap = res.data.info
    },
    /**
     * 获取星座options与默认选择项
     * @param constellationLabel 当前选择的星座label
     * @param isChangeManually 是否通过手动点击改变星座
     */
    onConstellationChange (constellationLabel, isChangeManually) {
      /* 星座选择对象赋值 */
      const constellationNames = Object.keys(this.constellationNameSatellitesMap)
      const defaultConstellationName = constellationLabel || constellationNames[0]
      this.constellationSelect = {
        options: constellationNames,
        selected: defaultConstellationName
      }
      if (isChangeManually) {
        this.onSatelliteChange()
      }
    },
    /**
     * 获取卫星options与默认选择项
     * @param satelliteLabel 当前选择的卫星label
     * @param satellite 当前选择的卫星
     */
    onSatelliteChange (satelliteLabel, satellite) {
      /* 卫星选择对象赋值 */
      let satellites = this.constellationNameSatellitesMap[this.constellationSelect.selected]
      satellite = satellite && satellite.cnName ? satellite : satellites[0]
      this.satelliteSelect = {
        options: satellites,
        selected: `${satellite.cnName}(${satellite.alias})`,
        selectedSatellite: satellite
      }
      satellite.constellationName = this.constellationSelect.selected
      this.$emit('onSatelliteChange', satellite)
    }
  },
  destroyed() {
    this.$EventBus.$off('changeSatellite')
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.chose-container {
  display: flex;

  /* 左侧标签 */
  .left-label {
    background-color: rgb(248, 248, 248);
    width: 5vw;
    min-width: 60px;
    flex-shrink: 0;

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
  ::v-deep .right-choices {
    display: flex;
    flex-wrap: wrap;
    padding: 10px 30px 10px 30px;

    span {
      font-size: 11px;
      border: none !important;
      width: 200px;
    }
  }
}
</style>
