<template>
  <GridLayout
    :col-num="layoutColNum"
    :is-draggable="isCustomising"
    :is-mirrored="false"
    :layout.sync="paramChartGridOpts"
    :margin="[3, 5]"
    :responsive="true"
    :row-height="layoutRowHeight"
    :use-css-transforms="true"
    :vertical-compact="true"
    @layout-ready="setChartSize"
  >
    <GridItem
      ref="layoutItem"
      v-for="(item, index) in subscribedUserConfig[packageName]"
      :key="item.name"
      :h="paramChartGridOpts[index].h"
      :i="paramChartGridOpts[index].i"
      :maxH=20
      :maxW=12
      :minH=8
      :minW=3
      :w="paramChartGridOpts[index].w"
      :x="paramChartGridOpts[index].x"
      :y="paramChartGridOpts[index].y"
      class="real-time-telemetry__param-data-chart-container__grid-chart-item"
      @resized="updateChartSize"
      @container-resized="containerResizedEvent"
    >
      <SingleParamChart
        :ref="`${index}_ParamChart`"
        :chartSize="chartSize[index]"
        :param="subscribedParamsMap[item.id]"
      />
    </GridItem>
  </GridLayout>
</template>

<script>
import { mapGetters, mapState } from 'vuex'
import SingleParamChart from './SingleParamChart'
import { GridLayout, GridItem } from 'vue-grid-layout'
import globalFunction from 'utils/globalFunction'

const addFrom = (length) => {
  return Array.from({ length }, (_, index) => ({
    x: 0,
    y: index,
    w: 4,
    h: 10,
    i: index
  }))
}

export default {
  name: 'GridChart',
  props: ['packageName', 'layoutColNum'],
  data () {
    return {
      paramChartGridOpts: addFrom(20),
      layoutRowHeight: 32,
      isCustomising: true,
      chartSize: []
    }
  },
  mounted () {
    const that = this
    const { length } = this.subscribedUserConfig[this.packageName]
    that.paramChartGridOpts = addFrom(length)
  },
  watch: {
    subscribedParamsMap: {
      deep: true,
      handler () {
        const { length } = this.subscribedUserConfig[this.packageName]
        this.paramChartGridOpts = addFrom(length)
      }
    },
    layoutColNum (data) {
      const that = this
      setTimeout(() => {
        const { length } = that.subscribedUserConfig[this.packageName]
        that.paramChartGridOpts = addFrom(length)
      }, 600)
    }
  },
  components: {
    SingleParamChart,
    GridLayout,
    GridItem
  },
  methods: {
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
    containerResizedEvent: globalFunction.debounce(function () {
      // debugger
      const { length } = this.subscribedUserConfig[this.packageName]
      // console.log(this.$refs.layoutItem[0].$el.offsetWidth)
      let {
        offsetWidth: width
      } = this.$refs.layoutItem[0].$el
      if (width === 0) width = 420
      // console.log(width, height)
      for (let i = 0; i < length; i++) {
        this.updateChartSize(i, 0, 0, 310, width)
      }
    }, 500)
  },
  computed: {
    ...mapState({
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    ...mapGetters(['subscribedUserConfig'])
  }
}
</script>

<style scoped>

</style>
