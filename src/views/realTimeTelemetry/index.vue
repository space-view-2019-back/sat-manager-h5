<template>
  <div class="real-time-main">
    <!-- 星座遥测包选择头 -->
    <PageHeader class="real-time-telemetry__constellation-container"/>
    <div v-if="satellite" :class="{'is-open': isOpen}" class="real-time-telemetry__param-data-container">
      <!-- 遥测数据Table -->
      <div class="real-time-telemetry__param-data-tabs-container">
        <template v-if="pageNameTabs.length > 0">
          <el-tooltip effect="dark" :content="isOpen ? '收缩' : '展开'" placement="top-end">
            <el-button type="text" class="change-width" :icon="isOpen ? 'el-icon-d-arrow-left' : 'el-icon-d-arrow-right'" @click="isOpen = !isOpen" />
          </el-tooltip>
          <real-tabs :value="'0'" :page-name-tabs="pageNameTabs" @beforeLeave="beforeLeave" @removeTab="removeTab">
            <template slot-scope="{title, index}">
              <tableReal :index="index" :table-data="title" class="real-time-telemetry__param-data-table-container"/>
            </template>
          </real-tabs>
        </template>
        <template v-else>
          <div class="real-time-telemetry__param-data-tabs-container">
            <tableReal class="real-time-telemetry__param-data-table-container"/></div>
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
        <real-tabs v-else :value="chartValue" :page-name-tabs="pageNameChartTabs" @removeTab="removeChartTab">
          <template slot-scope="{ title }">
            <div v-for="(item, index) in subscribedUserConfig[title]" :key="item.name"
                 style="width: 100%; height: 300px">
              <SingleParamChart
                :ref="`${index}_ParamChart`"
                :param="subscribedParamsMap[item.id]"
              />
            </div>
          </template>
        </real-tabs>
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
// import VueGridLayout from 'vue-grid-layout'
import PageHeader from './components/PageHeader'
// import ParamDataTable from './components/ParamDataTable'
import SingleParamChart from './components/SingleParamChart'
import realTabs from './components/RealTabs'
import tableReal from './components/tableReal'
import { mapGetters, mapState } from 'vuex'
import store from 'store/store'
import { cloneDeep } from 'lodash'

export default {
  components: {
    // GridLayout: VueGridLayout.GridLayout,
    // GridItem: VueGridLayout.GridItem,
    PageHeader,
    // ParamDataTable,
    tableReal,
    SingleParamChart,
    realTabs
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
      chartValue: '0'
    }
  },
  watch: {
    pageNameChartTabs (newData) {
      console.log(newData)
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
  mounted () {},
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
    removeTab (tabs) {
      store.commit('realTimeDisplay/SET_PAGE_NAME_TABS', tabs)
      const arr = []
      tabs.forEach(v => {
        arr.push(v.title)
      })
      this.$EventBus.$emit('setSelectedPackages', arr)
    },
    removeChartTab (tabs, title) {
      const data = cloneDeep(this.subscribedUserConfig)
      delete data[title]
      store.commit('realTimeDisplay/SET_CHART_CONFIG', data)
      store.commit('realTimeDisplay/SET_PAGE_CHART_TABS', tabs)
    },
    beforeLeave (tab) {
      store.commit('realTimeDisplay/SET_ACTIVE_TAB', tab)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.realTimeDisplay.satellite,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    ...mapGetters(['pageNameTabs', 'pageNameChartTabs', 'subscribedUserConfig'])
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
    //justify-content: space-between;
    .no-image {
      display: block;
      text-align: center;
      font-size: 14px;
    }

    .real-time-telemetry {
      &__param-data-table-container,
      &__param-data-chart-container {
        //box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);
        border: 1px solid #ebeef5;
        background-color: #fff;
        color: #303133;
      }

      &__param-data-tabs-container {
        width: calc(75vw - 215px);
        transition: width .5s;
        position: relative;
        margin-top: 3px;
        background-color: #FFFFFF;
        height: calc(100vh - 100px);

        .change-width {
          position: absolute;
          right: 20px;
          top: 50px;
          font-size: 32px;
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
        background-color: #ffffff;

        &__grid-chart-item {
          touch-action: none;
          box-sizing: border-box;
        }
      }
    }
  }
}
</style>
