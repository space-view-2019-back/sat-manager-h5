<template>
  <div
    class="header-container"
    :class="{ 'header-container-larger': !isShowKeyInformations }"
  >
    <div class="header-container-left">
      <img :src="logoUrl" class="qxsj-logo" @click="goHome" alt="" />
      <el-popover
        popper-class="satellite-popover"
        placement="bottom-start"
        trigger="hover"
        :visible-arrow="false"
        :disabled="showTransitInformation"
      >
        <def-cascader
          v-model="satelliteSelect"
          :props="{ multiple: true }"
          :options="satelliteoptions"
        >
          <template slot-scope="{ node, data }">
            <div class="slot-container">
              <span>{{ data.label }}</span>
              <span v-if="!node.isLeaf && data.children">
                {{ data.children.length }}
              </span>
            </div>
          </template>
        </def-cascader>
        <div
          class="info-item"
          :class="{
            'info-item-active': satelliteSelect.length > 0,
            '--disabled-item': showTransitInformation,
          }"
          slot="reference"
        >
          <svg-icon icon="satellite" />
          <span class="info-item-title">卫星 {{ getSatelliteRatio }}</span>
        </div>
      </el-popover>
      <el-popover
        popper-class="station-popover"
        placement="bottom-start"
        trigger="hover"
        :visible-arrow="false"
        :disabled="showTransitInformation"
      >
        <def-cascader
          ref="stationCascader"
          v-model="stationSelect"
          icon="station"
          :props="{ multiple: true }"
          :options="stationOptions"
          @change="changeStation"
        >
          <template slot-scope="{ node, data }">
            <div class="slot-container">
              <span>{{ data.label }}</span>
              <span v-if="!node.isLeaf && data.children">
                {{ data.children.length }}
              </span>
            </div>
          </template>
        </def-cascader>
        <div
          class="info-item"
          :class="{
            'info-item-active': stationSelect.length > 0,
            '--disabled-item': showTransitInformation,
          }"
          slot="reference"
        >
          <svg-icon icon="station" />
          <span class="info-item-title">地面站 {{ getRatio }}</span>
        </div>
      </el-popover>
      <div
        class="info-item no-word-select"
        :class="{
          'info-item-active': isShowKeyInformations,
          '--disabled-item': showTransitInformation,
        }"
        @click="setKeyInformations"
      >
        <svg-icon icon="menu" />
        <span class="info-item-title">关键信息</span>
      </div>
      <div
        class="info-item no-word-select"
        @click="openTransitDialog"
        :class="{ 'info-item-active': showTransitInformation }"
      >
        <svg-icon icon="center" />
        <span class="info-item-title">运控中心</span>
      </div>
    </div>
    <div class="header-container-right">
      <div class="header-select" v-show="satellite && !showTransitInformation">
        <svg-icon icon="satellite" />
        <div class="header-select-satellite">{{ satellite?.label }}</div>
        <span class="link-status" v-if="currentSatelliteId">已连接</span>
      </div>

      <div class="time">{{ date.timeStr }}</div>
      <div class="date">
        <div class="year">{{ date.dateStr.slice(0, 5) }}</div>
        <div class="mmdd">{{ date.dateStr.slice(5) }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import StationModel from 'api/sat-basic/StationModel'
import DefCascader from '@/components/DefCascader.vue'
import { mapState } from 'vuex'
import { groupBy } from 'lodash'

let vm
export default {
  components: { DefCascader },
  data() {
    return {
      logoUrl: '',
      titleUrl: require('images/logo/xzygjs-logo.png'),
      weatherUrl: require('images/logo/cloud-logo.png'),
      editionUrl: require('images/logo/edition.png'),
      isActive: true,
      date: {
        dateStr: '',
        timeStr: '',
      },
      activeInfo: 0,
      currentSatelliteId: 1,
      satelliteSelect: [],
      satelliteoptions: [],
      stationSelect: [],
      stationOptions: [],
      idStationMaps: {},
    }
  },
  computed: {
    getSatelliteRatio() {
      const num1 = this.satelliteSelect.length
      const num2 = this.getAllLeafCount(this.satelliteoptions)
      return `${num1}/${num2}`
    },
    getRatio() {
      const num1 = this.stationSelect.length
      const num2 = this.getAllLeafCount(this.stationOptions)
      return `${num1}/${num2}`
    },
    ...mapState({
      satellite: (state) => state.monitorCenter.satellite,
      isShowKeyInformations: (state) => state.monitorCenter.isShowKeyInformations,
      showTransitInformation: (state) => state.monitorCenter.showTransitInformation,
    }),
  },
  watch: {
    satelliteSelect() {
      const satelliteSelectOptions = this.filterOptions()
      this.$EventBus.$emit('satelliteSelectChange', satelliteSelectOptions)
    },
  },
  methods: {
    async getLogoUrl() {
      const promise = await UserModel.getLogoInfo()
      if (promise.data.status) {
        this.logoUrl = promise.data.info.screenLogo
      }
    },
    /**
     * 获取所有地面站
     */
    async getAllStation() {
      const promise = await StationModel.getProviderList()
      if (promise?.data?.status) {
        const providerList = promise.data.info
        const {
          data: { status, info },
        } = await StationModel.listStationsByCondition(providerList.map((e) => e.id))
        if (status) {
          const idStationMaps = {}
          info.forEach((e) => {
            idStationMaps[e.id] = e
          })
          this.idStationMaps = Object.freeze(idStationMaps)
          // 获取所有地面站
          const group = groupBy(info, 'providerId')
          this.stationOptions = providerList.map((e) => ({
            value: e.id,
            label: e.name,
            children: group[e.id].map((item) => ({
              value: item.id,
              label: item.name,
            })),
          }))
        }
      }
    },
    /**
     * 选择基站
     */
    changeStation(e) {
      const stationIdList = e.map((e) => e[e.length - 1])
      const stationList = stationIdList.map((id) => this.idStationMaps[id])
      this.$EventBus.$emit('stationSelectChange', stationList)
    },
    filterOptions() {
      const selectedValues = this.satelliteSelect.map(
        (option) => option[option.length - 1]
      )
      const flatOptions = this.flattenOptions(this.satelliteoptions)
      return flatOptions.filter((option) => selectedValues.includes(option.value))
    },
    flattenOptions(options) {
      return options.reduce((acc, option) => {
        if (option.children) {
          acc.push(...this.flattenOptions(option.children))
        } else {
          acc.push({ label: option.label, value: option.value })
        }
        return acc
      }, [])
    },
    /**
     * 跳转到首页
     */
    goHome() {
      this.$router.push('/')
    },
    /**
     * 设置关键信息显隐
     */
    setKeyInformations() {
      if (this.showTransitInformation) return
      this.$store.commit(
        'monitorCenter/SET_IS_SHOW_KEY_INFORMATIONS',
        !this.isShowKeyInformations
      )
    },
    /**
     * 打开过境信息dialog
     */
    openTransitDialog() {
      this.$store.commit(
        'monitorCenter/SET_SHOW_TRANSIT_INFORMATION',
        !this.showTransitInformation
      )
    },
    /**
     * 跳转到星座运管监视页面
     */
    goScreenPage() {
      this.$router.push('/screen')
    },
    updateTime() {
      const [date, time] = this.$dateUtil
        .format(new Date(), 'yyyy年MM月dd日 HH:mm:ss')
        .split(' ')
      this.date.dateStr = date
      this.date.timeStr = time
    },
    getAllLeafCount(options) {
      // 递归函数，用于遍历节点
      function traverse(node) {
        // 基本情况：如果节点没有子节点，那么它是一个叶子节点
        if (!node.children || node.children.length === 0) {
          return 1 // 叶子节点，计数为1
        }
        // 递归情况：节点有子节点，遍历它们
        return node.children.reduce((sum, child) => sum + traverse(child), 0)
      }

      // 从根节点开始遍历
      return options.reduce((sum, option) => sum + traverse(option), 0)
    },
    selectAll(key, optionsData) {
      // 遍历所有选项，将其标记为已选中状态
      let selectedOptions = []
      traverseOptions(optionsData)
      this[key] = selectedOptions

      function traverseOptions(options, path = []) {
        options.forEach((option) => {
          const currentPath = [...path, option.value]
          if (!option.children || option.children.length === 0) {
            selectedOptions.push(currentPath)
          }
          if (option.children) {
            traverseOptions(option.children, currentPath)
          }
        })
      }
    },
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      if (res.data.status) {
        this.satelliteoptions = this.formatOptions(res.data.info)
      }
      this.selectAll('satelliteSelect', this.satelliteoptions)
    },
    formatOptions(obj) {
      let options = []
      Object.keys(obj).forEach((key) => {
        if (obj[key].length > 0) {
          options.push({
            value: key,
            label: key,
            children: obj[key].map((item) => {
              return {
                value: item.id,
                label: item.cnName,
              }
            }),
          })
        }
      })
      return options
    },
  },
  created() {
    vm = this
    this.getLogoUrl()
    this.getAllStation()
    setInterval(() => {
      this.updateTime()
    }, 1000)
    this.queryAuthedSatelliteGroup()
  },
}
</script>

<style lang="scss" scoped>
$color-gray: #b6b8bd;
.header-container {
  position: absolute;
  top: 0px;
  width: calc(100% - 40px);
  height: 72px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 9;
  padding: 0 20px;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  font-family: 'Open Sans';

  &-left {
    min-width: 720px;
    height: 100%;
    display: inline-flex;
    align-items: center;
    flex-wrap: nowrap;
    img {
      height: 43px;
      margin-right: 68px;
      cursor: pointer;
    }
    .info-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 32px;
      height: 28px;
      flex-wrap: nowrap;
      color: #707070;
      font-size: 14px;
      cursor: pointer;
      .info-item-title {
        white-space: nowrap;
      }
      // 选取前两个子元素
      &:nth-child(-n + 2) {
        position: relative;
        top: 1px;
      }
      .svg-icon {
        color: #707070 !important;
        margin-right: 8px;
      }
      &.info-item-active {
        color: #fff;
        font-weight: 700;
        .svg-icon {
          color: #fff !important;
          margin-right: 8px;
        }
      }
      &.--disabled-item {
        cursor: not-allowed;
      }
    }
    .active-info {
      color: #fff;
      .svg-icon {
        color: #fff !important;
      }
    }
  }

  &-right {
    width: 420px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: nowrap;
    .header-select {
      position: relative;
      width: 225px;
      height: 40px;
      margin-right: 32px;
      background-color: #262626;
      border-radius: 8px;
      .header-select-satellite {
        position: absolute;
        left: 54px;
        top: 2px;
        width: calc(100% - 58px);
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
      }
      .svg-icon {
        position: absolute;
        left: 2px;
        top: 2px;
        z-index: 1;
        border-radius: 6px;
        color: #f57136 !important;
        padding: 10px 13px;
        background-color: #4f4f4f;
      }
      .link-status {
        position: absolute;
        bottom: 0px;
        left: 54px;
        color: #616161;
        font-size: 12px;
        transform: scale(0.85);
      }
    }
    .time {
      color: #fff;
      margin: 18px 4px 0;
      font-size: 16px;
      width: 60px;
    }
    .date {
      width: 66px;
      font-size: 13px;
      color: #fff;
      .year,
      .mmdd {
        text-align: right;
      }
    }
  }
}
.header-container-larger {
  background: inherit;
  backdrop-filter: inherit;
}
</style>
<style lang="scss">
.screen-el-select {
  background-color: #1c1c1c;
  border-color: #000;
  .el-select-dropdown__item.selected,
  .el-select-dropdown__item.hover {
    color: #fff;
    background-color: #203737;
  }
  .popper__arrow {
    border-bottom-color: #000 !important;
    &:after {
      border-bottom-color: #000 !important;
    }
  }
}
.satellite-popover,
.station-popover {
  padding: 0;
  border: none;
  top: 60px !important;
  background: transparent !important;
  .el-popper {
    margin: 0;
    border: none;
    background: transparent !important;
  }
  .slot-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
