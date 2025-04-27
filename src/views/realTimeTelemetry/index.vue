<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <page-header @onPageHeaderHeightChange="onPageHeaderHeightChange" />
    <div
      v-if="satellite"
      :class="{ 'is-open': isOpen, 'table-close': tableIsOpen }"
      class="display-container"
    >
      <!-- 遥测数据Table -->
      <div class="left-container" :style="checkStyle">
        <template>
          <el-tooltip
            :content="isOpen ? '展开曲线栏' : '关闭曲线栏'"
            effect="dark"
            placement="top-end"
          >
            <el-button
              :icon="isOpen ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"
              class="change-width"
              type="text"
              @click="isOpen = !isOpen"
            />
          </el-tooltip>
          <package-tabs
            v-if="selectedPkgNamesInTab.length > 0"
            :is-fixed="false"
            :selected-pkg-names-in-tab="pkgArr"
            :value="tableValue"
            @onTabChange="onTabChange"
            @removeTab="removeTab"
          >
            <template slot-scope="{ packageName, id }">
              <param-data-table
                v-if="isShowParamDataTable(packageName)"
                :ref="'paramDataTable' + tableId"
                :current-package-name="packageName"
                :table-id="id"
                :default-page-height="pageHeight"
                :frequency-band="frequencyBand"
                :update-frequency-band="updateFrequencyBand"
                class="table-container"
                @sendWSMessage="sendWSMessage"
                @viewChartTab="viewChartTab"
                @setCrossPkgParam="setCrossPkgParam"
                @updateAlnesPushChannel="getFrequencyBand"
                :style="checkStyle"
              />
            </template>
          </package-tabs>

          <param-data-table
            v-else
            @setCrossPkgParam="setCrossPkgParam"
            :frequency-band="frequencyBand"
            :update-frequency-band="false"
            class="table-container"
          />
        </template>
      </div>

      <!-- 遥测数据charts -->
      <div class="right-container" :style="checkStyle">
        <!-- 展开/关闭表格 -->
        <el-tooltip
          v-if="pageNameChartTabs.length !== 0"
          :content="tableIsOpen ? '展开表格' : '关闭表格'"
          effect="dark"
          placement="top-end"
        >
          <el-button
            :icon="tableIsOpen ? 'el-icon-d-arrow-right' : 'el-icon-d-arrow-left'"
            class="change-width"
            type="text"
            @click="tableIsOpen = !tableIsOpen"
          />
        </el-tooltip>

        <div class="chart-container" :style="checkStyle">
          <div v-if="!pageNameChartTabs.length" class="chart-container__no-subscribe">
            <!-- TODO 更新无订阅参数时的样式 -->
            <el-image :src="url" fit="scale-down" width="40%"></el-image>
            <span class="no-image">暂无订阅参数</span>
          </div>
          <package-tabs
            v-else
            ref="chartRef"
            :is-fixed="true"
            :selected-pkg-names-in-tab="pageNameChartTabs"
            :value="chartValue"
            @removeTab="removeChartTab"
          >
            <template slot-scope="{ packageName }">
              <template v-if="subscribedUserConfig[packageName].length > 0">
                <grid-chart
                  :layout-col-num="tableIsOpen ? 12 : 1"
                  :packageName="packageName"
                />
              </template>
              <template v-else>
                <div class="chart-container__no-subscribe">
                  <!-- TODO 更新无订阅参数时的样式 -->
                  <el-image :src="url" fit="scale-down" width="40%"></el-image>
                  <span class="no-image">暂无订阅参数</span>
                </div>
              </template>
            </template>
          </package-tabs>
        </div>
      </div>
    </div>

    <web-socket ref="webSocket" :pageName="'[实时遥测]'" @reconnect="reconnectSocket" />
  </div>
</template>

<script>
import store from 'store/store'
import { mapGetters, mapState } from 'vuex'
import { cloneDeep } from 'lodash'
// import VueGridLayout from 'vue-grid-layout'
import PageHeader from './components/PageHeader'
import PackageTabs from './components/PackageTabs'
import ParamDataTable from './components/ParamDataTable'
import GridChart from './components/GridChart'
import WebSocket from 'components/WebSocket'
import SatTelemetryConsumer from 'api/sat-telemetry-consumer'

export default {
  components: {
    // GridLayout: VueGridLayout.GridLayout,
    // GridItem: VueGridLayout.GridItem,
    PageHeader,
    ParamDataTable,
    PackageTabs,
    GridChart,
    WebSocket,
  },
  data() {
    return {
      paramChartGridOpts: [],
      layoutRowHeight: 40,
      isCustomising: true,
      chartSize: [],
      url: require('../../assets/images/logo/chart.png'),
      isOpen: false,
      tableIsOpen: false,
      chartValue: '0',
      tableValue: '1',
      tableId: '',
      pageHeight: 0,
      frequencyBand: '-1',
      updateFrequencyBand: false,
    }
  },
  watch: {
    pkgArr(newData) {
      // 全选反选时正常显示table
      if (newData.length === 1 || (newData.length > 1 && !this.activeTab)) {
        this.tableValue = newData[0]?.name.toString()
        store.commit('realTimeDisplay/SET_ACTIVE_TAB', newData[0]?.name.toString())
      }
      if (newData.length < 1) {
        store.commit('realTimeDisplay/SET_ACTIVE_TAB', null)
      }
    },
    pageNameChartTabs(newData) {
      if (newData.length > 0) this.chartValue = newData[0]?.name.toString()
    },
    satellite() {
      this.getFrequencyBand()
    },
  },
  mounted() {
    this.getFrequencyBand()
    this.$EventBus.$on('changeWssData', async () => {
      this.$refs['paramDataTable' + this.tableId]?.changeWSSubscribedParam()
    })
    this.$EventBus.$on('refreshActive', (activeTab) => {
      this.onTabChange(activeTab)
    })

    // 通过直接修改卫星分类修改tab显示问题
    this.$EventBus.$on('changeTab', async (newData = []) => {
      if (newData.length > 0) {
        const ids = newData.map((item) => item.name)
        // 判断关闭的是否当前显示页面
        const isNowShow = ids.includes(this.activeTab)
        if (!isNowShow) {
          store.commit('realTimeDisplay/SET_ACTIVE_TAB', newData[0]?.name)
          this.tableValue = newData[0]?.name
        }
      }
    })
  },
  beforeDestroy() {
    store.commit('realTimeDisplay/SET_ACTIVE_TAB', null)
    this.$EventBus.$off('changeWssData')
    this.$EventBus.$off('refreshActive')
    this.$EventBus.$off('changeTab')
  },
  methods: {
    // 获取微厘数推送渠道
    async getFrequencyBand() {
      if (this.satellite?.constellation != '微厘星座') return
      const res = await SatTelemetryConsumer.getAlnesPushChannel(this.satellite.id)
      if (res.data.status) {
        this.$set(this, 'frequencyBand', res.data.info?.pushChannel || '')
        this.$set(this, 'updateFrequencyBand', res.data.info?.update || false)
      }
    },
    /**
     * 设置跨包查询参数
     */
    setCrossPkgParam(param) {
      if (!param) return
      let index = this.pkgArr.findIndex((i) => i.type && i.type === 'crossPkg')
      if (index > -1) {
        this.pkgArr[index].title = '跨包查询-' + param
        this.tableValue = this.pkgArr[index].name
        this.tableId = this.tableValue
        store.commit('realTimeDisplay/SET_ACTIVE_TAB', this.tableValue)
        return
      }
      let uuid = this.$fun.getUUID()
      this.pkgArr.push({
        title: '跨包查询-' + param,
        name: uuid,
        type: 'crossPkg',
      })

      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', [
        ...this.selectedPkgNamesInTab,
        { name: this.selectedPkgNamesInTab.length || 1, title: '跨包查询-' + param },
      ])

      this.tableValue = uuid
      this.tableId = this.tableValue
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', this.tableValue)
      store.commit('realTimeDisplay/SET_PKG_ARR', this.pkgArr)
    },
    // webSocket发生重连
    reconnectSocket() {
      this.$EventBus.$emit('reconnectSocket')
    },
    customiseGrid() {
      this.isCustomising = !this.isCustomising
      const parsedGridLayout = JSON.stringify(this.paramChartGridOpts)
      localStorage.setItem('paramChartGridOpts', parsedGridLayout)
    },
    setChartSize(chartLayout) {
      chartLayout.forEach((chart) => {
        let height = chart.h * this.layoutRowHeight
        let width = (chart.w / this.layoutColNum) * document.body.offsetWidth
        this.chartSize.push({
          height,
          width,
        })
      })
    },
    updateChartSize(i, newH, newW, newHPx, newWPx) {
      let refName = i + '_ParamChart'
      this.$refs[refName][0].resizeChart(newHPx, newWPx)
    },
    removeTab(tabs, title, active) {
      // // 判断删除的是否是跨包查询参数
      let index = this.pkgArr.findIndex((i) => i.title === title && i.type === 'crossPkg')
      if (index > -1) {
        store.commit('realTimeDisplay/SET_PKG_ARR', tabs)
      }
      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', tabs)
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', active)
      this.$EventBus.$emit(
        'setSelectedPkgNames',
        tabs.map((e) => e.title)
      )
    },
    removeChartTab(tabs, title) {
      const data = cloneDeep(this.subscribedUserConfig)
      delete data[title]
      store.commit('realTimeDisplay/SET_CHART_CONFIG', data)
      store.commit('realTimeDisplay/SET_PAGE_CHART_TABS', tabs)
    },
    onTabChange(tab) {
      this.getFrequencyBand()
      if (this.pkgArr[tab.index].type && this.pkgArr[tab.index].type === 'crossPkg') {
        this.tableValue = tab.name
        this.tableId = tab.name
        store.commit('realTimeDisplay/SET_ACTIVE_TAB', tab.name)
        return
      }
      if (this.tableId === tab.name) return
      this.tableId = tab.name
      this.tableValue = tab.name
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', tab.name)
    },
    /**
     * 数据接收
     */
    onWSMessage(e) {
      this.$refs['paramDataTable' + this.tableId]?.handleWSMessage(e)
    },
    /**
     * 数据发送
     */
    sendWSMessage(data) {
      console.log(data, 'data')
      this.$refs.webSocket.sendMessage(data)
    },

    // 显示曲线时切换对应到分组
    viewChartTab(data) {
      if (data && data.name && this.chartValue !== data.name) {
        this.chartValue = data.name
      }
    },
    onPageHeaderHeightChange(height) {
      this.pageHeight = height
    },
  },
  computed: {
    ...mapState({
      isCollapse: (state) => state.sidebar.isCollapse,
      satellite: (state) => state.realTimeDisplay.satellite,
      activeTab: (state) => state.realTimeDisplay.activeTab,
    }),
    ...mapGetters([
      'selectedPkgNamesInTab',
      'pageNameChartTabs',
      'subscribedUserConfig',
      'pkgArr',
      'activeTab',
    ]),
    isShowParamDataTable() {
      return (packageName) => {
        let needPackageName = this.pkgArr.filter((v) => v.name === this.activeTab)[0]
          ?.title
        return needPackageName === packageName
      }
    },
    checkStyle() {
      return {
        '--page-header-height': this.pageHeight + 'px',
        '--collapse-width': this.isCollapse ? '173px' : '0px',
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
/* 固定“暂无参数”图片大小，避免chart-container隐藏时图片缩小 */
::v-deep .el-image__inner {
  width: 25rem;
}

/* table关闭状态样式 */
.display-container.table-close {
  .left-container {
    width: 0 !important;
    overflow: hidden;
  }

  .table-container {
    width: 0 !important;
  }

  .chart-container {
    width: calc(100vw - 215px) !important;
  }

  .el-tabs__header {
    width: calc(100vw - 240px) !important;
  }
}

/* table完全展开显示状态样式 */
.display-container.is-open {
  .left-container {
    width: calc(100vw - 215px + var(--collapse-width)) !important;
  }
  .table-container {
    // width: calc(100vw - 215px) !important;
    width: calc(100vw - 215px + var(--collapse-width)) !important;
  }

  .chart-container {
    width: 0 !important;
  }
}

.display-container {
  width: 100%;
  height: 98%;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;

  .no-image {
    display: block;
    text-align: center;
    font-size: 14px;
  }

  .table-container,
  .chart-container {
    border: 1px solid #ebeef5;
    color: #303133;
  }

  .left-container {
    width: calc(75vw - 215px + var(--collapse-width));
    transition: width 0.5s;
    position: relative;
    margin-top: 3px;
    background-color: #ffffff;
    height: calc(100vh - (100px + var(--page-header-height)));

    .change-width {
      position: absolute;
      right: 10px;
      top: 50%;
      font-size: 20px;
      color: #c0c4cc;
      z-index: 999;
    }
  }

  .table-container {
    border-radius: 3px;
    width: calc(75vw - 215px + var(--collapse-width));
    transition: width 0.5s;
    height: calc(100vh - (150px + var(--page-header-height)));
  }

  .chart-container__no-subscribe {
    background-color: #f2f2f2;
    height: 100%;
    display: flex;
    align-items: center;
    flex-direction: column;
  }

  .right-container {
    height: calc(100vh - 100px);
    position: relative;

    .change-width {
      position: absolute;
      top: 50%;
      left: 10px;
      font-size: 20px;
      color: #c0c4cc;
      z-index: 999;
      background-color: #ffffff;
    }

    .chart-container {
      width: 25vw;
      transition: width 0.5s;
      height: calc(100vh - (100px + var(--page-header-height)));
      border: none;
      overflow-y: scroll;
      margin: 3px 5px 0;

      .grid-chart-item {
        touch-action: none;
        box-sizing: border-box;
      }
    }
  }
}
</style>
