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
      if (this.chart) {
        this.chart.clear()
      }
      const chartDom = document.getElementById('chart')
      this.chart = echarts.init(chartDom)
      let option = {
        grid: {
          top: '20%',
          left: '120px',
          right: '60px',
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
          right: 0,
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

      this.getChartData(paramIds, 1)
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

    /**
     *
     * 获取图表数据
     */
    async getChartData(paramIds, current) {
      if (!this.chartVisible) {
        return // 如果 chartVisible 关闭，则停止递归调用
      }

      this.search.currentPage = current
      const size = 3

      let { timeType, startTime, endTime } = this.search

      let searchStartDate = new Date(startTime)
      let searchEndDate = new Date(endTime)

      /* 获取数据总页数 */
      this.search.total = Math.ceil(
        (searchEndDate.getTime() - searchStartDate.getTime()) / (size * 86400000)
      )
      /* 根据当前页数计算时间 */
      let startDate = null
      let endDate = null
      if (current === 1) {
        /* 如果当前为第一页 */
        startDate = searchStartDate
        endDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(startDate, size))
        if (endDate.getTime() > searchEndDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate
        }
        this.chart.showLoading({
          text: 'loading',
          textColor: '#000',
          maskColor: 'rgba(255, 255, 255, 0.8)',
        })
      } else if (current === this.search.total) {
        /* 如果当前为最后一页 */
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        )
        endDate = searchEndDate
      } else {
        /* 如果为中间页 */
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        )
        endDate = this.$dateUtil.plusDay(startDate, size)
      }
      /* 根据查询时间进行参数查询 */
      let promise = await ParamDataModel.queryForEcharts(
        this.satellite.id,
        paramIds,
        [1, 2],
        timeType,
        [
          this.$dateUtil.formatByDefault(startDate),
          this.$dateUtil.formatByDefault(endDate),
        ],
        false
      )
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`曲线查询失败，原因：${promise.data.msg}`)
        return
      }
      this.chart.hideLoading()
      this.chart.resize()
      this.appendDataToChart(promise.data.info)
      if (this.search.currentPage < this.search.total) {
        await this.getChartData(paramIds, ++current)
      } else {
        this.$emit('closeChartLoaded')
      }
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
    //随着屏幕大小调节图表
    window.addEventListener('resize', () => {
      this.chart.resize()
    })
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
