<template>
  <div class="real-time-main">
    <!-- 星座遥测包选择头 -->
    <PageHeader class="real-time-telemetry__constellation-container"/>
    <div v-if="satellite" :class="{'is-open': isOpen}" class="real-time-telemetry__param-data-container">
      <!-- 遥测数据Table -->
      <div class="real-time-telemetry__param-data-tabs-container">
        <template>
          <el-tooltip effect="dark" :content="isOpen ? '展开曲线栏' : '关闭曲线栏'" placement="top-end">
            <el-button
              type="text"
              class="change-width"
              @click="isOpen = !isOpen"
              :icon="isOpen ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'"
            />
          </el-tooltip>

          <package-tabs
            v-if="selectedPkgNamesInTab.length > 0"
            @onTabChange="onTabChange"
            @removeTab="removeTab"
            :value="tableValue"
            :is-fixed="false"
            :selected-pkg-names-in-tab="pkgArr">
            <!--            :selected-pkg-names-in-tab="selectedPkgNamesInTab">-->
            <template slot-scope="{packageName, id}">
              <param-data-table
                v-if="isShowParamDataTable(packageName)"
                :current-package-name="packageName"
                :table-id="id"
                :ref="'paramDataTable' + tableId"
                @sendWSMessage="sendWSMessage"
                class="real-time-telemetry__param-data-table-container"
              />
            </template>
          </package-tabs>

          <param-data-table
            v-else
            class="real-time-telemetry__param-data-table-container"
          />
        </template>
      </div>

      <!-- 遥测数据charts -->
      <div class="real-time-telemetry__param-data-chart-container">
        <div
          v-if="Object.keys(pageNameChartTabs).length === 0"
          class="real-time-telemetry__param-data-chart-container__no-subscribe"
        >
          <!--          TODO 更新无订阅参数时的样式 -->
          <el-image :src="url" fit="scale-down" width="40%"></el-image>
          <span class="no-image">暂无订阅参数</span>
        </div>
        <package-tabs
          v-else
          @removeTab="removeChartTab"
          :value="chartValue"
          :is-fixed="true"
          :selected-pkg-names-in-tab="pageNameChartTabs">
          <template slot-scope="{packageName}">
            <template v-if="subscribedUserConfig[packageName].length > 0">
              <div v-for="(item, index) in subscribedUserConfig[packageName]" :key="item.name"
                   style="width: 100%; height: 320px">
                <SingleParamChart
                  :ref="`${index}_ParamChart`"
                  :param="subscribedParamsMap[item.id]"
                />
              </div>
            </template>
            <template v-else>
              <div
                class="real-time-telemetry__param-data-chart-container__no-subscribe"
              >
                <!--          TODO 更新无订阅参数时的样式 -->
                <el-image :src="url" fit="scale-down" width="40%"></el-image>
                <span class="no-image">暂无订阅参数</span>
              </div>
            </template>
          </template>
        </package-tabs>
<!--        <package-tabs :value="chartValue" :page-name-tabs="pageNameChartTabs" @removeTab="removeChartTab">-->
<!--          <template slot-scope="{ title }">-->
<!--            <div v-for="(item, index) in subscribedUserConfig[title]" :key="item.name"-->
<!--                 style="width: 100%; height: 300px">-->
<!--              <SingleParamChart-->
<!--                :ref="`${index}_ParamChart`"-->
<!--                :param="subscribedParamsMap[item.id]"-->
<!--              />-->
<!--            </div>-->
<!--          </template>-->
<!--        </package-tabs>-->
        <!--        <GridLayout-->
        <!--          :layout.sync = "paramChartGridOpts"-->
        <!--          :col-num="layoutColNum"-->
        <!--          :is-draggable="isCustomising"-->
        <!--          :is-mirrored="false"-->
        <!--          :margin="[3, 5]"-->
        <!--          :responsive="true"-->
        <!--          :row-height="layoutRowHeight"-->
        <!--          :use-css-transforms="true"-->
        <!--          :vertical-compact="true"-->
        <!--          @layout-ready="setChartSize"-->
        <!--        >-->
        <!--          <GridItem-->
        <!--            v-for="(paramId, index) in subscribedParamIds"-->
        <!--            :key="paramId"-->
        <!--            :h="paramChartGridOpts[index].h"-->
        <!--            :i="paramChartGridOpts[index].i"-->
        <!--            :w="paramChartGridOpts[index].w"-->
        <!--            :x="paramChartGridOpts[index].x"-->
        <!--            :y="paramChartGridOpts[index].y"-->
        <!--            class="real-time-telemetry__param-data-chart-container__grid-chart-item"-->
        <!--            @resized="updateChartSize"-->
        <!--          >-->
        <!--            <SingleParamChart-->
        <!--              :ref="`${index}_ParamChart`"-->
        <!--              :chartSize="chartSize[index]"-->
        <!--              :param="subscribedParamsMap[paramId]"-->
        <!--            />-->
        <!--          </GridItem>-->
        <!--        </GridLayout>-->
      </div>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
import { mapGetters, mapState } from 'vuex'
import { cloneDeep } from 'lodash'
// import VueGridLayout from 'vue-grid-layout'
import PageHeader from './components/PageHeader'
import SingleParamChart from './components/SingleParamChart'
import PackageTabs from './components/PackageTabs'
import ParamDataTable from './components/ParamDataTable'

export default {
  components: {
    // GridLayout: VueGridLayout.GridLayout,
    // GridItem: VueGridLayout.GridItem,
    PageHeader,
    ParamDataTable,
    SingleParamChart,
    PackageTabs
  },
  data () {
    return {
      paramChartGridOpts: Array.from({ length: 300 }, (_, index) => ({
        x: 0,
        y: index,
        w: 12,
        h: 10,
        i: index
      })),
      layoutColNum: 12,
      layoutRowHeight: 40,
      isCustomising: true,
      chartSize: [],
      url: require('../../assets/images/logo/chart.png'),
      isOpen: false,
      chartValue: '0',
      tableValue: '1',
      websocket: {
        obj: null,
        heartBeatIntervalId: null,
        reconnectIntervalId: null
      },
      tableId: ''
    }
  },
  watch: {
    pkgArr (newData) {
      if (newData.length === 1) {
        this.tableValue = newData[0]?.name.toString()
        // if (this.isFirst) this.$nextTick(() => this.initWS())
        store.commit('realTimeDisplay/SET_ACTIVE_TAB', newData[0]?.name.toString())
      }
    },
    pageNameChartTabs (newData) {
      if (newData.length === 1) this.chartValue = newData[0]?.name.toString()
    }
  },
  beforeMount () {
    // if (localStorage.getItem('paramChartGridOpts')) {
    //   try {
    //     this.paramChartGridOpts = JSON.parse(localStorage.getItem('paramChartGridOpts'))
    //   } catch (e) {
    //     localStorage.removeItem('paramChartGridOpts')
    //   }
    // } else {
    //   this.subscribedParamIds.forEach((paramId, index) => {
    //     this.paramChartGridOpts[paramId] = {
    //       x: 0,
    //       y: index,
    //       w: 12,
    //       h: 40,
    //       i: paramId
    //     }
    //   })
    // }
  },
  mounted () {
    this.initWS()
    this.$EventBus.$on('changeWssData', async () => {
      if (this.websocket.obj) {
        this.$refs['paramDataTable' + this.tableId]?.changeWSSubscribedParam()
      }
    })
  },
  beforeDestroy () {
    store.commit('realTimeDisplay/SET_ACTIVE_TAB', null)
    this.$EventBus.$off('changeWssData')
    this.stopWSHeartBeat()
    this.stopWSReconnect()
  },
  methods: {
    customiseGrid () {
      this.isCustomising = !this.isCustomising
      const parsedGridLayout = JSON.stringify(this.paramChartGridOpts)
      localStorage.setItem('paramChartGridOpts', parsedGridLayout)
    },
    setChartSize (chartLayout) {
      chartLayout.forEach(chart => {
        let height = chart.h * this.layoutRowHeight
        let width = (chart.w / this.layoutColNum) * document.body.offsetWidth
        this.chartSize.push({
          height,
          width
        })
      })
    },
    updateChartSize (i, newH, newW, newHPx, newWPx) {
      let refName = i + '_ParamChart'
      this.$refs[refName][0].resizeChart(newHPx, newWPx)
    },
    removeTab (tabs, title, active) {
      store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', tabs)
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', active)
      this.$EventBus.$emit('setSelectedPkgNames', tabs.map(e => e.title))
    },
    removeChartTab (tabs, title) {
      const data = cloneDeep(this.subscribedUserConfig)
      delete data[title]
      store.commit('realTimeDisplay/SET_CHART_CONFIG', data)
      store.commit('realTimeDisplay/SET_PAGE_CHART_TABS', tabs)
    },
    onTabChange (tab) {
      if (this.tableId === tab.name) return
      // this.$refs['paramDataTable' + this.tableId]?.stopUpdateTableData()
      this.tableId = tab.name
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', tab.name)
      // this.$refs['paramDataTable' + this.tableId]?.updateData()
    },
    /**
     * 初始化WebSocket
     */
    initWS () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const url = `${this.$var.config.enableSecureWSS ? 'wss' : 'ws'}://${this.$var.baseUrl.webSocket}/infoWebSocket/${this.$fun.getUUID()}`
      this.websocket.obj = new WebSocket(url)
      this.websocket.obj.onmessage = this.onWSMessage
      this.websocket.obj.onopen = this.onWSOpen
      this.websocket.obj.onerror = this.onWSError
      this.websocket.obj.onclose = this.onWSClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen () {
      // this.recoverySelectedPackages()
      this.$toastUtil.showNotification(
        '提示',
        '与服务器连接成功，遥测数据显示正常！',
        'success',
        800
      )
      // this.$refs['paramDataTable' + this.tableId]?.changeWSSubscribedParam()
      this.stopWSReconnect() // 断开重连
      this.startWSHeartBeat() // 开启心跳
    },
    /**
     * 数据接收
     */
    onWSMessage (e) {
      this.$refs['paramDataTable' + this.tableId]?.handleWSMessage(e.data)
    },
    /**
     * 数据发送
     */
    sendWSMessage (Data) {
      this.websocket.obj.send(Data)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWSHeartBeat () {
      this.websocket.heartBeatIntervalId = setInterval(() => {
        this.sendWSMessage(JSON.stringify({ type: 'heart' }))
      }, 3000)
    },
    /**
     * 连接建立失败重连
     */
    onWSError () {
      this.$toastUtil.showNotification(
        '错误',
        'WebSocket断开连接，遥测数据显示异常！'
      )
    },
    /**
     * 断开连接
     */
    onWSClose () {
      this.stopWSHeartBeat()
      this.startReconnectWS()
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopWSHeartBeat () {
      if (this.websocket.heartBeatIntervalId) {
        clearInterval(this.websocket.heartBeatIntervalId)
        this.websocket.heartBeatIntervalId = null
      }
    },
    /**
     * 开始重连WebSocket
     */
    startReconnectWS () {
      this.stopWSReconnect()
      this.websocket.reconnectIntervalId = setInterval(() => {
        this.initWS()
      }, 3000)
    },
    /**
     * 停止WebSocket重连
     */
    stopWSReconnect () {
      if (this.websocket.reconnectIntervalId) {
        clearInterval(this.websocket.reconnectIntervalId)
        this.websocket.reconnectIntervalId = null
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.realTimeDisplay.satellite,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap,
      activeTab: state => state.realTimeDisplay.activeTab
    }),
    ...mapGetters(['selectedPkgNamesInTab', 'pageNameChartTabs', 'subscribedUserConfig', 'pkgArr']),
    isShowParamDataTable () {
      return (packageName) => {
        // let needPackageName = this.selectedPkgNamesInTab[this.activeTab]?.title
        // let needPackageName = this.pkgArr[this.activeTab]?.title
        let needPackageName = this.pkgArr.filter(v => v.name === this.activeTab)[0]?.title
        return needPackageName === packageName
      }
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.real-time-main {
  .el-image__inner {
    width: 25rem;
  }
}

.real-time-telemetry {
  &__constellation-container {
    width: 100%;
    height: 5%;
  }

  &__param-data-container.is-open {
    .real-time-telemetry__param-data-tabs-container {
      width: calc(100vw - 215px) !important;
    }

    .real-time-telemetry__param-data-table-container {
      width: calc(100vw - 215px) !important;
    }

    .real-time-telemetry__param-data-chart-container {
      width: 0 !important;
    }
  }

  &__param-data-container {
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

    .real-time-telemetry {
      &__param-data-table-container,
      &__param-data-chart-container {
        border: 1px solid #ebeef5;
        color: #303133;
      }

      &__param-data-tabs-container {
        width: calc(75vw - 215px);
        transition: width .5s;
        position: relative;
        margin-top: 3px;
        height: calc(100vh - 100px);

        .change-width {
          position: absolute;
          right: 0;
          top: 0;
          font-size: 20px;
          color: #C0C4CC;
          z-index: 999;
        }
      }

      &__param-data-table-container {
        border-radius: 3px;
        width: calc(75vw - 215px);
        transition: width .5s;
        height: calc(100vh - 150px);
      }

      &__param-data-chart-container__no-subscribe {
        background-color: #F2F2F2;
        height: 100%;
        display: flex;
        align-items: center;
        flex-direction: column;
      }

      &__param-data-chart-container {
        width: 25vw;
        transition: width .5s;
        height: 100%;
        border: none;
        overflow-y: scroll;
        margin: 3px 5px 0;
        position: relative;

        &__grid-chart-item {
          touch-action: none;
          box-sizing: border-box;
        }
      }
    }
  }
}
</style>
