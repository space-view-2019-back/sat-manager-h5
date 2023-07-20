<template>
  <div class="popover">
    <page-header
      @onSatelliteChange="onSatelliteChange"
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
    >
      <template #breadcrumb>
        <el-breadcrumb v-if="satellite" separator=">">
          <el-breadcrumb-item>{{ satellite.constellation }}</el-breadcrumb-item>
          <el-breadcrumb-item>{{ satellite.cnName }}</el-breadcrumb-item>
          <el-breadcrumb-item
            class="package-display-block"
            v-if="
              packageCheckbox.checkedPackageNames &&
              packageCheckbox.checkedPackageNames.length
            "
          >
            {{ packageCheckbox.checkedPackageNames.join(' | ') }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </template>

      <!-- 遥测包选择 -->
      <div class="package-select-container">
        <div>
          <p>分类</p>
        </div>
        <div>
          <el-checkbox
            v-model="packageCheckbox.isCheckAll"
            :indeterminate="packageCheckbox.isIndeterminate"
            @change="onPackageCheckAllChange"
          >
            全选按钮
          </el-checkbox>
          <el-checkbox-group
            v-model="packageCheckbox.checkedPackageNames"
            @change="onCheckedPackageChange"
          >
            <el-checkbox
              v-for="pkg in packageCheckbox.packageNameBParamsMap.packages"
              :key="pkg"
              :label="pkg"
            >
              {{ pkg }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </page-header>
  </div>
</template>

<script>
import store from 'store/store'
import UserModel from 'api/sat-basic/UserModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import PageHeader from 'components/ConstellationPageHeader'
import { mapGetters, mapState } from 'vuex'
import { cloneDeep, find, uniq, intersection } from 'lodash'

export default {
  components: {
    PageHeader,
  },
  data() {
    return {
      satellite: {},
      packageCheckbox: {
        isCheckAll: false, // 是否全选
        isIndeterminate: false, // 全选框选中状态
        checkedPackageNames: [], // 已选中包
        packageNameBParamsMap: [], // 全部遥测包,
        satIdPackageNameBParamsMaps: null, // key-卫星id value-全部遥测包
      },
      isSatelliteInfoInitialized: false,
    }
  },
  computed: {
    ...mapGetters(['subscribedUserConfig', 'pkgArr']),
    ...mapState({
      packageNameBParamsMap: (state) => state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: (state) => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: (state) => state.realTimeDisplay.subscribedParamsMap,
      pageNameChartTabs: (state) => state.realTimeDisplay.pageNameChartTabs,
    }),
  },
  mounted() {
    this.$EventBus.$on('refreshBParamsAndTabs', async (packageInfoUniq) => {
      await this.queryAuthedParamGroup()
      let newPackageNameBParamsMap =
        this.packageCheckbox.satIdPackageNameBParamsMaps[this.satellite.id]
      this.packageCheckbox.packageNameBParamsMap = newPackageNameBParamsMap
      store.commit(
        'realTimeDisplay/SET_PACKAGE_NAME_BPARAMS_MAP',
        newPackageNameBParamsMap
      )
      await this.setSelectedPkgNames(packageInfoUniq)
      await this.queryUserSubscribeGroup(this.satellite.id)
    })
    this.$EventBus.$on('setSelectedPkgNames', async (checkedPackageNames) => {
      await this.setSelectedPkgNames(checkedPackageNames)
    })
    this.$EventBus.$on('refreshBParams', async () => {
      await this.queryAuthedParamGroup()
      let newPackageNameBParamsMap =
        this.packageCheckbox.satIdPackageNameBParamsMaps[this.satellite.id]
      this.packageCheckbox.packageNameBParamsMap = newPackageNameBParamsMap
      store.commit(
        'realTimeDisplay/SET_PACKAGE_NAME_BPARAMS_MAP',
        newPackageNameBParamsMap
      )
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('refreshBParamsAndTabs')
    this.$EventBus.$off('setSelectedPkgNames')
    this.$EventBus.$off('refreshBParams')
  },
  methods: {
    /**
     * 选择卫星
     */
    async onSatelliteChange(satellite) {
      this.satellite = satellite

      /* 清空当前已选包和已显示参数 */
      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', [])
      store.commit('realTimeDisplay/SET_CHART_CONFIG', {})
      await store.dispatch('realTimeDisplay/setPageChartTabs', [])

      /* 根据恢复缓存中对应卫星已选遥测包 */
      this.recoverySelectedPackages()

      /* 若没有获取过遥测包与参数数据则查询 */
      if (!this.packageCheckbox.satIdPackageNameBParamsMaps) {
        await this.queryAuthedParamGroup()
      }

      /* 获取当前卫星遥测包 */
      let packageNameBParamsMap =
        this.packageCheckbox.satIdPackageNameBParamsMaps[this.satellite.id]
      if (!packageNameBParamsMap) {
        this.$toastUtil.showMessage(`${this.satellite.cnName}无遥测包数据`, 'error')
      }
      this.packageCheckbox.packageNameBParamsMap = packageNameBParamsMap
      store.commit('realTimeDisplay/SET_PACKAGE_NAME_BPARAMS_MAP', packageNameBParamsMap)
      /* 更改Vuex当前卫星 */
      store.commit('realTimeDisplay/SET_SATELLITE', satellite)

      /* 获取当前过境圈次 */
      let promise = await SatelliteModel.preTelemetryPlan(satellite.id)
      let currentTelemetryPlan = promise.data.info
      store.commit('realTimeDisplay/SET_CURRENT_TELEMETRY_PLAN', currentTelemetryPlan)
      this.isSatelliteInfoInitialized = true

      /* 清空图表 */
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', [])
      await this.queryUserSubscribeGroup(satellite.id)
    },
    /**
     * 查询用户订阅组信息及其下参数信息
     */
    async queryUserSubscribeGroup(id) {
      if (id) {
        const res = await UserModel.querySubscribeParamGroup()
        const {
          data: { status, info },
        } = res
        if (status) {
          let subscribedParamIds = []
          let subscribedParamsMap = {}
          const obj = {}
          Object.keys(info || {}).forEach((v) => {
            info[v].forEach((b) => {
              if (b.params && b.params.length > 0) {
                if (v === id) {
                  obj[b.groupName] = b.params
                }
                b.params.forEach((s) => {
                  if (v === id) {
                    let cloneParam = cloneDeep(s)
                    subscribedParamIds.push(s.id)
                    subscribedParamsMap[s.id] = cloneParam
                  }
                })
              } else {
                if (v === id) {
                  obj[b.groupName] = []
                }
              }
            })
          })
          // await store.dispatch('realTimeDisplay/setPageChartTabs', [])
          store.commit(
            'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
            uniq(subscribedParamIds)
          )
          store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', subscribedParamsMap)
          /* 设置pageNameChartTabs */
          /* 设置subscribedUserConfig */
          await store.dispatch('realTimeDisplay/setSubMerge', obj)
        }
      }
    },
    /**
     * 重设用户订阅组信息及其下参数信息
     */
    resetUserSubscribeGroup(newAddName, paramsArr) {
      if (!newAddName || !paramsArr) return
      let isUserSubscribed = paramsArr[0].type === 3
      if (!isUserSubscribed) return
      let index = this.pageNameChartTabs.findIndex((e) => e.title === newAddName)
      /* 如果index > -1,证明存在于图标中，不需要再加入 */
      if (index > -1) return
      let subscribedParamIds = []
      let subscribedParamsMap = {}
      const obj = {}
      obj[newAddName] = paramsArr
      paramsArr.forEach((e) => {
        subscribedParamIds.push(e.id)
        subscribedParamsMap[e.id] = cloneDeep(e)
      })
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', uniq(subscribedParamIds))
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', subscribedParamsMap)
      store.dispatch('realTimeDisplay/setSubMerge', obj)
    },
    /**
     * 重新查询所有星包与参数
     */
    async queryAuthedParamGroup() {
      let res = await UserModel.queryAuthedParamGroup('', true)
      if (res.data.status) {
        this.packageCheckbox.satIdPackageNameBParamsMaps = res.data.info
      }
    },
    /**
     * 遥测包全选按钮值变更触发事件
     */
    onPackageCheckAllChange(isCheckAll) {
      this.packageCheckbox.checkedPackageNames = isCheckAll
        ? this.packageCheckbox.packageNameBParamsMap.packages
        : []
      const arr = []
      this.packageCheckbox.checkedPackageNames.forEach((v, index) => {
        const obj = {
          title: v,
          name: index,
        }
        arr.push(obj)
      })
      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', arr)
      this.onCheckedPackageChange()
    },
    /**
     * 已选遥测包变更触发事件
     */
    onCheckedPackageChange() {
      /* 变更全选checkbox勾选样式 */
      let allPackageNum = Object.keys(this.packageCheckbox.packageNameBParamsMap).length
      let checkedPackageNum = this.packageCheckbox.checkedPackageNames.length
      if (!checkedPackageNum) {
        // 已选遥测包数量为0
        this.packageCheckbox.isCheckAll = false
        this.packageCheckbox.isIndeterminate = false
      } else {
        if (allPackageNum === checkedPackageNum) {
          // 全选
          this.packageCheckbox.isCheckAll = true
          this.packageCheckbox.isIndeterminate = false
        } else {
          // 选择部分
          this.packageCheckbox.isCheckAll = false
          this.packageCheckbox.isIndeterminate = true
        }
      }
    },
    onPageHeaderHeightChange(height) {
      this.$emit('onPageHeaderHeightChange', height)
    },
    /**
     * 设置已选遥测包
     */
    async setSelectedPkgNames(checkedPackageNames) {
      /* 等待卫星数据初始化 */
      while (!this.isSatelliteInfoInitialized || !checkedPackageNames) {
        await this.$threadUtil.sleep(200)
      }
      /* 卫星数据初始化完成 */
      const arr = [] // [{title: pkgName, name: index }]
      const arr1 = [] // [{title: pkgName, name: UUID }]
      const pkgArr = this.pkgArr
      // 给选中卫星分组生成固定ID
      checkedPackageNames.forEach((v, index) => {
        const res = find(pkgArr, { title: v })
        if (res) {
          arr1.push(res)
        } else {
          let obj = {
            title: v,
            name: this.$fun.getUUID(),
          }
          arr1.push(obj)
        }
      })
      const crossPkg = pkgArr.find((i) => i.type == 'crossPkg')
      if (!arr1.some((i) => i.type == 'crossPkg')) {
        crossPkg && arr1.push(crossPkg)
      }
      if (!arr.some((i) => i.type == 'crossPkg')) {
        crossPkg && arr.push({ ...crossPkg, name: arr.length })
      }

      store.commit('realTimeDisplay/SET_PKG_ARR', arr1)
      this.$EventBus.$emit('changeTab', arr1)
      checkedPackageNames.forEach((v, index) => {
        const obj = {
          title: v,
          name: index,
        }
        arr.push(obj)
      })
      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', arr)
      this.packageCheckbox.checkedPackageNames = checkedPackageNames
      this.onCheckedPackageChange()
    },
    /**
     * 恢复缓存中当前卫星已选遥测包
     */
    recoverySelectedPackages() {
      let satIdSelectedPkgNameMap =
        this.$storageUtil.getLocalStorage('satIdSelectedPkgNameMap') || {}
      this.setSelectedPkgNames(satIdSelectedPkgNameMap[this.satellite.id] || [])
    },
  },
  watch: {
    // packageNameBParamsMap (newData) {
    //   this.packageCheckbox.packageNameBParamsMap = newData
    // },
    /**
     * 监视当前已选包
     */
    'packageCheckbox.checkedPackageNames': {
      handler(newVal, oldVal) {
        const checkedPkgNames = cloneDeep(newVal)

        /* 如果某个包中没有参数则去除这个包 */
        newVal.forEach((v, index) => {
          if (!this.packageCheckbox.packageNameBParamsMap[v]) {
            checkedPkgNames.splice(index, 1)
          }
        })
        /* 新旧选择包名一致，直接返回 */
        if (checkedPkgNames.toString() === oldVal.toString()) {
          return
        }

        /* 重新勾选时，如果勾选了用户自定义的组，且chart中没有数据，则回显chart */
        let newAddName = newVal.filter((e) => !oldVal.includes(e))[0]
        let paramsArr = this.packageCheckbox.packageNameBParamsMap[newAddName]
        this.resetUserSubscribeGroup(newAddName, paramsArr)

        /* 设置当前选中包到LocalStorage中 */
        let satIdSelectedPkgNameMap =
          this.$storageUtil.getLocalStorage('satIdSelectedPkgNameMap') || {}
        satIdSelectedPkgNameMap[this.satellite.id] = checkedPkgNames
        this.$storageUtil.setLocalStorage(
          'satIdSelectedPkgNameMap',
          satIdSelectedPkgNameMap
        )

        this.$EventBus.$emit('setSelectedPkgNames', checkedPkgNames)
      },
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
/* 遥测包选择容器 */
.package-select-container {
  display: flex;

  /* 分类Label */
  & > div:nth-of-type(1) {
    background-color: #f8f8f8;
    width: 5vw;
    flex-shrink: 0;

    & > p {
      color: #515a6e;
      margin-left: 10%;
      margin-top: 8%;
      vertical-align: middle;
      font-size: 13px;
      font-weight: 600;
    }
  }

  /* 遥测包展示 */
  & > div:nth-of-type(2) {
    width: 90%;
    padding: 0.5% 0 0.5% 2%;

    ::v-deep .el-checkbox {
      width: 160px;
    }

    ::v-deep .el-checkbox__label {
      font-size: 12px !important;
      color: #606266 !important;
    }
  }
}

/* 已选遥测包展示 */
.package-display-block {
  max-width: 75vw;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
