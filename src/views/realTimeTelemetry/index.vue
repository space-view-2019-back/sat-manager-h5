<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader class="real-time-telemetry__constellation-container"/>

    <div v-if="satellite" class="real-time-telemetry__param-data-container">
      <!-- 遥测数据Table -->
      <ParamDataTable class="real-time-telemetry__param-data-table-container"/>

      <!-- 遥测数据charts -->
      <div class="real-time-telemetry__param-data-chart-container">
        <div v-if="subscribedParamIds.length===0" class="real-time-telemetry__param-data-chart-container__no-subscribe">
          <!--          TODO 更新无订阅参数时的样式 -->
          <el-image fit="scale-down" width="40%"
                    src="https://iconfont.alicdn.com/t/d45617c1-ff54-4614-9af5-00640f517561.png"></el-image>
          <span>暂无订阅参数</span>
        </div>
        <GridLayout
          :layout.sync="paramChartGridOpts"
          :col-num="layoutColNum"
          :row-height="layoutRowHeight"
          :is-draggable="isCustomising"
          :is-resizable="isCustomising"
          :is-mirrored="false"
          :vertical-compact="true"
          :margin="[3, 5]"
          :responsive="true"
          :use-css-transforms="true"
          @layout-ready="setChartSize"
        >
          <GridItem
            class="real-time-telemetry__param-data-chart-container__grid-chart-item"
            v-for="(paramId, index) in subscribedParamIds"
            :key="paramId"
            :x="paramChartGridOpts[index].x"
            :y="paramChartGridOpts[index].y"
            :w="paramChartGridOpts[index].w"
            :h="paramChartGridOpts[index].h"
            :i="paramChartGridOpts[index].i"
            @resized="updateChartSize"
          >
            <SingleParamChart
              :ref="`${index}_ParamChart`"
              :param="subscribedParamsMap[paramId]"
              :chartSize="chartSize[index]"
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
      paramChartGridOpts: [
        {
          x: 0,
          y: 0,
          w: 12,
          h: 10,
          i: 0
        },
        {
          x: 0,
          y: 1,
          w: 12,
          h: 10,
          i: 1
        },
        {
          x: 0,
          y: 2,
          w: 12,
          h: 10,
          i: 2
        }
      ],
      layoutColNum: 12,
      layoutRowHeight: 40,
      isCustomising: true,
      chartSize: []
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
  },
  methods: {
    customiseGrid () {
      this.isCustomising = !this.isCustomising
      const parsedGridLayout = JSON.stringify(this.paramChartGridOpts)
      localStorage.setItem('paramChartGridOpts', parsedGridLayout)
    },
    setChartSize (chartLayout) {
      chartLayout.forEach((chart) => {
        let height = chart.h * this.layoutRowHeight
        let width = chart.w / this.layoutColNum * document.body.offsetWidth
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

<style rel="stylesheet/scss" lang="scss">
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

    .real-time-telemetry {

      &__param-data-table-container, &__param-data-chart-container {
        //box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);
        border: 1px solid #ebeef5;
        background-color: #FFF;
        color: #303133;
      }

      &__param-data-table-container {
        border-radius: 3px;
        margin-top: 3px;
        width: 61.8%;
        height: 100%;
      }

      &__param-data-chart-container {
        width: 38%;
        height: 100%;
        margin-top: -2px;
        border: none;
        overflow-y: scroll;
        background: transparent;

        &__grid-chart-item {
          touch-action: none;
          box-sizing: border-box;
        }
      }
    }
  }
}
</style>
