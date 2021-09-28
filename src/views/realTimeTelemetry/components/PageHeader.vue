<template>
  <el-popover
    trigger="hover"
    :visible-arrow="false"
    placement="bottom-start"
    :width="constellationContainerWidth"
    class="real-time-telemetry-header__popover"
    popper-class="real-time-telemetry-header__popover-content">
    <el-button slot="reference">
      <el-breadcrumb separator=">" v-if="satellite">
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
import { mapGetters, mapState } from 'vuex'
import { cloneDeep, uniq } from 'lodash'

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
    ...mapGetters(['subscribedUserConfig']),
    ...mapState({
      displayParams: state => state.realTimeDisplay.displayParams,
      packageNameBParamsMap: state => state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    })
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
      const arr = []
      checkedPackageNames.forEach((v, index) => {
        const obj = {
          title: v,
          name: index
        }
        arr.push(obj)
      })
      store.commit('realTimeDisplay/SET_PAGE_NAME_TABS', arr)
      this.packageCheckbox.checkedPackageNames = checkedPackageNames
      this.onCheckedPackageChange()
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
      this.$storageUtil.setSessionStorage('selectedPackageNames', {
        satelliteId: this.satellite.id,
        selectedPackageNames: []
      })
      store.commit('realTimeDisplay/SET_PAGE_NAME_TABS', [])
      await store.dispatch('realTimeDisplay/setPageChartTabs', [])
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
      await store.dispatch('commonState/setSatelliteInfo', satellite)

      /* 获取当前过境圈次 */
      let promise = await SatelliteModel.preTelemetryPlan(satellite.id)
      let currentTelemetryPlan = promise.data.info
      store.commit('realTimeDisplay/SET_CURRENT_TELEMETRY_PLAN', currentTelemetryPlan)
      this.isSatelliteInfoInitialized = true
      // 清空图表
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', [])
      await this.getData(satellite.id)
    },
    // 查询用户订阅组信息及其下参数信息
    async getData (id) {
      if (id) {
        const res = await UserModel.queryAllGroup()
        const {
          data: {
            status,
            info
          }
        } = res
        if (status) {
          let cloneSubscribedParamIds = cloneDeep(this.subscribedParamIds)
          let cloneSubscribedParamsMap = cloneDeep(this.subscribedParamsMap)
          const obj = {}
          Object.keys(info).forEach(v => {
            info[v].forEach(b => {
              if (b.params && b.params.length > 0) {
                if (v === id) {
                  obj[b.groupName] = b.params
                }
                b.params.forEach(s => {
                  if (v === id) {
                    let cloneParam = cloneDeep(s)
                    cloneSubscribedParamIds.push(s.id)
                    cloneSubscribedParamsMap[s.id] = cloneParam
                  }
                })
              } else {
                if (v === id) {
                  obj[b.groupName] = []
                }
              }
            })
          })
          // uniq去重
          // await store.dispatch('realTimeDisplay/setPageChartTabs', [])
          store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', uniq(cloneSubscribedParamIds))
          store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', cloneSubscribedParamsMap)
          await store.dispatch('realTimeDisplay/setSubMerge', obj)
        }
      }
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
      const arr = []
      this.packageCheckbox.checkedPackageNames.forEach((v, index) => {
        const obj = {
          title: v,
          name: index
        }
        arr.push(obj)
      })
      store.commit('realTimeDisplay/SET_PAGE_NAME_TABS', arr)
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
        // let displayParams = []
        // this.packageCheckbox.checkedPackageNames.forEach(checkedPackageName => {
        //   if (this.packageCheckbox.packageNameBParamsMap[checkedPackageName]) {
        //     displayParams = displayParams.concat(this.packageCheckbox.packageNameBParamsMap[checkedPackageName])
        //   }
        // })
        // store.commit('realTimeDisplay/SET_DISPLAY_PARAMS', displayParams)
      }
    },
    /**
     * 设置 ConstellationContainer 宽度
     */
    getConstellationContainerWidth () {
      this.constellationContainerWidth = document.getElementsByClassName('real-time-telemetry__constellation-container')[0].offsetWidth - 10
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
      } else {
        const arr = []
        Object.keys(data).forEach(v => {
          arr.push(v)
        })
        if (arr.length > 0) this.$EventBus.$emit('setSelectedPackages', arr)
      }
    },
    packageNameBParamsMap (newData) {
      this.packageCheckbox.packageNameBParamsMap = newData
    },
    'packageCheckbox.checkedPackageNames': {
      handler (newVal, oldVal) {
        const data = cloneDeep(newVal)

        if (data.toString() === oldVal.toString()) {
          return
        }
        newVal.forEach((v, index) => {
          if (!this.packageNameBParamsMap[v]) {
            data.splice(index, 1)
          }
        })
        this.$storageUtil.setSessionStorage('selectedPackageNames', {
          satelliteId: this.satellite.id,
          selectedPackageNames: data
        })
        this.$EventBus.$emit('setSelectedPackages', data)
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
      //background: #f8f8f8;
      border: 1px solid #ebeef5;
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
    margin-top: 3px !important;
    padding: 0 !important;
    width: calc(100vw - 220px) !important;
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
