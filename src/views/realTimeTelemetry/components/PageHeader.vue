<template>
  <el-popover
    trigger="hover"
    :visible-arrow="false"
    placement="bottom-start"
    :width="constellationContainerWidth"
    class="real-time-telemetry-header__popover"
    popper-class="real-time-telemetry-header__popover-content">
    <el-button slot="reference">
      <el-breadcrumb separator=">>" v-if="satellite">
        <el-breadcrumb-item>{{ satellite.constellation }}</el-breadcrumb-item>
        <el-breadcrumb-item>{{ satellite.cnName }}</el-breadcrumb-item>
        <el-breadcrumb-item v-if="packageCheckbox.checkedPackageNames&&packageCheckbox.checkedPackageNames.length">
          {{ packageCheckbox.checkedPackageNames.join(' | ') }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </el-button>

    <!-- 星座卫星选择头 -->
    <ConstellationHeader @onSatelliteChange="onSatelliteChange"/>

    <!-- 遥测包选择 -->
    <div class="real-time-telemetry-header__package-select-container">
      <div>
        <p>分类</p>
      </div>
      <div>
        <el-checkbox
          :indeterminate="packageCheckbox.isIndeterminate"
          v-model="packageCheckbox.isCheckAll"
          @change="onPackageCheckAllChange">全选按钮
        </el-checkbox>
        <el-checkbox-group v-model="packageCheckbox.checkedPackageNames" @change="onCheckedPackageChange">
          <el-checkbox v-for="pkg in Object.keys(packageCheckbox.packageNameBParamsMap)" :label="pkg" :key="pkg">
            {{ pkg }}
          </el-checkbox>
        </el-checkbox-group>
      </div>
    </div>
  </el-popover>
</template>

<script>
import store from 'store/store'
import UserModel from 'api/sat-user/UserModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import ConstellationHeader from 'components/ConstellationHeader'
import pakoUtil from 'utils/pakoUtil'
import { uniqBy } from 'lodash'
import { mapGetters } from 'vuex'

export default {
  components: {
    ConstellationHeader
  },
  data () {
    return {
      satellite: {},
      constellationContainerWidth: 0,
      packageCheckbox: {
        isCheckAll: false, // 是否全选
        isIndeterminate: false, // 全选框选中状态
        checkedPackageNames: [], // 已选中包
        packageNameBParamsMap: [], // 全部遥测包,
        satIdPackageNameBParamsMaps: null// key-卫星id value-全部遥测包
      },
      isSatelliteInfoInitialized: false
    }
  },
  computed: {
    ...mapGetters(['subscribedUserConfig'])
  },
  mounted () {
    /* 获取ConstellationContainer宽度 */
    this.getConstellationContainerWidth()

    this.$EventBus.$on('setSelectedPackages', async (checkedPackageNames) => {
      /* 等待卫星数据初始化 */
      while (!this.isSatelliteInfoInitialized) {
        await this.$threadUtil.sleep(200)
      }
      /* 卫星数据初始化完成 */
      this.packageCheckbox.checkedPackageNames = checkedPackageNames
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('setSelectedPackages')
  },
  methods: {
    /**
     * 选择卫星
     */
    async onSatelliteChange (satellite) {
      /* 清空当前已选包和已显示参数 */
      this.packageCheckbox.checkedPackageNames = []

      /* 若没有获取过遥测包与参数数据则查询 */
      if (!this.packageCheckbox.satIdPackageNameBParamsMaps) {
        await this.queryAuthedParamGroup()
      }
      this.satellite = satellite

      /* 获取当前卫星遥测包 */
      let satIdPackageNameBParamsMap = this.packageCheckbox.satIdPackageNameBParamsMaps[this.satellite.id]
      if (!satIdPackageNameBParamsMap) {
        this.$toastUtil.showMessage(`${this.satellite.cnName}无遥测包数据`, 'error')
      }
      this.packageCheckbox.packageNameBParamsMap = satIdPackageNameBParamsMap
      store.commit('realTimeDisplay/SET_PACKAGE_NAME_BPARAMS_MAP', satIdPackageNameBParamsMap)

      /* 更改Vuex当前卫星 */
      store.commit('realTimeDisplay/SET_SATELLITE', satellite)

      /* 获取当前过境圈次 */
      let promise = await SatelliteModel.preTelemetryPlan(satellite.id)
      let currentTelemetryPlan = promise.data.info
      store.commit('realTimeDisplay/SET_CURRENT_TELEMETRY_PLAN', currentTelemetryPlan)
      this.isSatelliteInfoInitialized = true
      // 清空图表
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', [])
    },
    /**
     * 重新查询所有星包与参数
     */
    async queryAuthedParamGroup () {
      let res = await UserModel.queryAuthedParamGroup()
      this.packageCheckbox.satIdPackageNameBParamsMaps = JSON.parse(pakoUtil.unzip(res.data.info))
    },
    /**
     * 遥测包全选按钮值变更触发事件
     */
    onPackageCheckAllChange (isCheckAll) {
      this.packageCheckbox.checkedPackageNames = isCheckAll ? Object.keys(this.packageCheckbox.packageNameBParamsMap) : []
      this.onCheckedPackageChange()
    },
    /**
     * 已选遥测包变更触发事件
     */
    onCheckedPackageChange () {
      /* 变更全选checkbox勾选样式 */
      let allPackageNum = Object.keys(this.packageCheckbox.packageNameBParamsMap).length
      let checkedPackageNum = this.packageCheckbox.checkedPackageNames.length
      if (!checkedPackageNum) { // 已选遥测包数量为0
        this.packageCheckbox.isCheckAll = false
        this.packageCheckbox.isIndeterminate = false
        store.commit('realTimeDisplay/SET_DISPLAY_PARAMS', [])
      } else {
        if (allPackageNum === checkedPackageNum) { // 全选
          this.packageCheckbox.isCheckAll = true
          this.packageCheckbox.isIndeterminate = false
        } else { // 选择部分
          this.packageCheckbox.isCheckAll = false
          this.packageCheckbox.isIndeterminate = true
        }
        /* 变更paramTable中展示参数 */
        let displayParams = []
        this.packageCheckbox.checkedPackageNames.forEach(checkedPackageName => {
          if (this.packageCheckbox.packageNameBParamsMap[checkedPackageName]) {
            displayParams = displayParams.concat(this.packageCheckbox.packageNameBParamsMap[checkedPackageName])
          }
        })
        store.commit('realTimeDisplay/SET_DISPLAY_PARAMS', uniqBy(displayParams, 'id'))
      }
    },
    /**
     * 设置 ConstellationContainer 宽度
     */
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('real-time-telemetry__constellation-container')[0].offsetWidth
    }
  },
  watch: {
    /**
     * 监视当前选中的packages
     */
     subscribedUserConfig (data) {
      let packageInfo = this.$storageUtil.getSessionStorage('selectedPackageNames')
      if (packageInfo) {
        if (packageInfo.selectedPackageNames && packageInfo.selectedPackageNames.length < 1) {
          const arr = []
          Object.keys(data).forEach(v => {
            arr.push(v)
          })
          this.$EventBus.$emit('setSelectedPackages', arr)
        } else {
          this.$EventBus.$emit('setSelectedPackages', packageInfo.selectedPackageNames)
        }
      }
    },
    'packageCheckbox.checkedPackageNames': {
      handler (newVal, oldVal) {
        if (newVal.toString() === oldVal.toString()) {
          return
        }
        this.onCheckedPackageChange()
        this.$storageUtil.setSessionStorage('selectedPackageNames', {
          satelliteId: this.satellite.id,
          selectedPackageNames: newVal
        })
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.real-time-telemetry-header {
  /* popover对应的触发按钮与按钮内容 */
  &__popover {
    button {
      width: 100%;
      background: #f8f8f8;
      border: 1px solid #EBEEF5;
    }

    .el-breadcrumb {
      display: flex;

      /* 面包屑中字体样式 */
      .el-breadcrumb__inner {
        font-size: 13px;
        font-weight: bold !important;
      }
    }
  }

  /* popover对应内容container */
  &__popover-content {
    margin-top: 0 !important;
    padding: 0 !important;
  }

  /* 遥测包选择容器 */
  &__package-select-container {
    display: flex;

    /* 分类Label */
    & > div:nth-of-type(1) {
      background-color: #f8f8f8;
      width: 5vw;

      & > p {
        color: #515a6e;
        margin-left: 10%;
        margin-top: 8%;
        vertical-align: middle;
        font-size: 13px;
        font-weight: 600;
      }
    }

    & > div:nth-of-type(2) {
      width: 90%;
      padding: 0.5% 0 0.5% 2%;

      .el-checkbox {
        width: 160px;

        .el-checkbox__label {
          font-size: 12px;
          color: #606266;
        }
      }
    }
  }
}

</style>
