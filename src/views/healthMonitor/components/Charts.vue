<template>
  <div id="chart"></div>
</template>

<script>
import * as echarts from 'echarts'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import { typeConfig } from './config'
export default {
  props: [
    'satellite',
    'charData',
    'search',
    'paramId',
    'chartVisible',
    'getParamName',
    'title',
  ],
  methods: {
    initChart(id) {
      const chartDom = document.getElementById('chart')
      console.log(this.search)
      this.chart = echarts.init(chartDom)
      let option = {
        grid: {
          top: '10%',
        },
        legend: {
          top: '5%',
          type: 'scroll',
          animation: false,
          width: '80%',
          align: 'right',
          selector: [
            {
              type: 'all or inverse',
              title: '全选',
            },
            {
              type: 'inverse',
              title: '反选',
            },
          ],
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              show: false,
            },
          },
          enterable: true,
          formatter: this.echartsToolTipsFormatter,
          extraCssText: 'max-height:50%;overflow:auto',
          showDelay: 0,
        },
        toolbox: {
          top: 20,
          right: 60,
          orient: 'vertical',
          dataZoom: [],
          feature: {
            dataZoom: {
              yAxisIndex: 'none',
            },
            restore: {},
            saveAsImage: {
              type: 'png',
              name: this.getSaveChartName(),
            },
          },
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
        },
        yAxis: {
          type: 'value',
        },
        dataZoom: [
          {
            type: 'slider',
            show: true,
          },
          {
            type: 'inside',
          },
          {
            type: 'slider',
            show: true,
            yAxisIndex: 0,
            height: '80%',
            left: '4%',
          },
        ],
        series: [],
      }

      let selectedParamIds = []
      const queryParams = this.search.paramList.find((i) => i.paramId === id)
      const paramIds = [
        queryParams.paramId,
        ...queryParams.joinParamList.map((i) => i.paramId),
      ].filter((i) => i)
      paramIds.forEach((paramId) => {
        selectedParamIds.push(paramId)
        option.series.push({
          name: `${this.getParamName(paramId)}`,
          paramId: paramId,
          type: 'line',
          sampling: 'lttb',
          showSymbol: false,
          data: [],
        })
      })
      this.chart.setOption(option)
      this.getChartData(paramIds)
    },
    getSaveChartName() {
      let validInfo = ''
      if (this.charData.totalType === 1) {
        validInfo += this.charData.validInfo.replace(',', '-')
      }
      return `${this.title}${typeConfig[this.charData.totalType]} [${validInfo}] ${
        this.search.startTime
      }—${this.search.endTime}`
    },
    /* 获取图表数据 */
    async getChartData(paramIds) {
      this.chart.showLoading({
        text: 'loading',
        textColor: '#000',
        maskColor: 'rgba(255, 255, 255, 0.8)',
      })
      const promise = await ParamDataModel.queryForEcharts(
        this.satellite.id,
        paramIds,
        this.search.cycleType,
        this.search.timeType,
        [this.search.startTime, this.search.endTime]
      )
      this.chart.hideLoading()

      this.appendDataToChart(promise.data.info)
    },
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart(allData) {
      let series = this.chart.getOption().series
      series.forEach((seriesItem) => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.paramId])
      })
      this.chart.setOption({
        series: series,
      })
    },
  },
  watch: {
    chartVisible() {
      if (this.chartVisible) {
        this.initChart(this.search.paramId)
      }
    },
  },
  mounted() {
    this.initChart(this.search.paramId)
  },
  beforeDestroy() {},
}
</script>

<style lang="scss" scoped>
#chart {
  width: 100%;
  height: 400px;
}
</style>
