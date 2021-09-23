<template>
  <div class="real-time-main">
    <!-- 星座遥测包选择头 -->
    <PageHeader class="real-time-telemetry__constellation-container"/>

    <div v-if="satellite" class="real-time-telemetry__param-data-container">
      <!-- 遥测数据Table -->
      <ParamDataTable class="real-time-telemetry__param-data-table-container"/>

      <!-- 遥测数据charts -->
      <div class="real-time-telemetry__param-data-chart-container">
        <div
          v-if="subscribedParamIds.length === 0"
          class="real-time-telemetry__param-data-chart-container__no-subscribe"
        >
          <!--          TODO 更新无订阅参数时的样式 -->
          <el-image :src="url" fit="scale-down" width="40%"></el-image>
          <span class="no-image">暂无订阅参数</span>
        </div>
        <GridLayout
          :layout.sync = "paramChartGridOpts"
          :col-num="layoutColNum"
          :is-draggable="isCustomising"
          :is-mirrored="false"
          :margin="[3, 5]"
          :responsive="true"
          :row-height="layoutRowHeight"
          :use-css-transforms="true"
          :vertical-compact="true"
          @layout-ready="setChartSize"
        >
          <GridItem
            v-for="(paramId, index) in subscribedParamIds"
            :key="paramId"
            :h="paramChartGridOpts[index].h"
            :i="paramChartGridOpts[index].i"
            :w="paramChartGridOpts[index].w"
            :x="paramChartGridOpts[index].x"
            :y="paramChartGridOpts[index].y"
            class="real-time-telemetry__param-data-chart-container__grid-chart-item"
            @resized="updateChartSize"
          >
            <SingleParamChart
              :ref="`${index}_ParamChart`"
              :chartSize="chartSize[index]"
              :param="subscribedParamsMap[paramId]"
            />
          </GridItem>
        </GridLayout>
      </div>
    </div>
  </div>
</template>

<script>
import VueGridLayout from 'vue-grid-layout'
import PageHeader from './components/PageHeader'
import ParamDataTable from './components/ParamDataTable'
import SingleParamChart from './components/SingleParamChart'
import { mapState } from 'vuex'

export default {
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    PageHeader,
    ParamDataTable,
    SingleParamChart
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
      url: require('../../assets/images/logo/chart.png')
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
          height: height,
          width: width
        })
      })
    },
    updateChartSize (i, newH, newW, newHPx, newWPx) {
      let refName = i + '_ParamChart'
      this.$refs[refName][0].resizeChart(newHPx, newWPx)
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.realTimeDisplay.satellite,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    })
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

      &__param-data-table-container {
        border-radius: 3px;
        margin-top: 3px;
        width: 61.8%;
        height: 100%;
      }
      &__param-data-chart-container__no-subscribe {
        background-color: #F2F2F2;
        height: 100%;
        display: flex;
        align-items: center;
        flex-direction: column;
      }
      &__param-data-chart-container {
        width: 38%;
        height: 100%;
        border: none;
        overflow-y: scroll;
        margin: 2px 5px 0;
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
