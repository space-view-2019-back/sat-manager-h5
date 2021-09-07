<template>
    <div :class="'charts-box-item charts-box-' + dkey"></div>
</template>

<script>
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import pakoUtil from 'utils/pakoUtil'
import { mapState } from 'vuex'

export default {
  name: 'EchartComponent',
  props: {
    selectedParams: {
      type: Array,
      default: () => {
        return []
      }
    },
    dkey: {
      type: String,
      default: () => {
        return 'default'
      }
    }
  },
    data () {
      return {
        chart: {
          isLoading: false,
          obj: null,
          page: {
            size: 7,
            total: 0,
            current: 0
          }
        }
      }
    },
    mounted () {
      this.$nextTick(() => {
        this.initChart()
        this.queryByCondition(1)
      })
    },
    watch: {
      selectedParams () {
        this.chart.obj.resize()
      }
    },
    computed: {
      ...mapState({
        satellite: state => state.paramQuery.satellite,
        searchCondition: state => state.paramQuery.searchCondition,
        displayType: state => state.paramQuery.displayType
      })
    },
    methods: {
      initChart () {
        if (this.chart.obj) {
          this.chart.obj.clear()
        }
        let option = {
          title: {
            text: '参数曲线'
          },
          legend: {
            type: 'scroll',
            animation: false,
            width: '80%',
            align: 'right',
            selector: [
              {
                type: 'all or inverse',
                title: '全选'
              },
              {
                type: 'inverse',
                title: '反选'
              }
            ]
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'cross',
              label: {
                show: false
              }
            },
            enterable: true,
            formatter: this.echartsToolTipsFormatter,
            extraCssText: 'max-height:50%;overflow:auto',
            showDelay: 0
          },
          toolbox: {
            top: 20,
            right: 60,
            orient: 'vertical',
            dataZoom: [],
            feature: {
              dataZoom: {
                yAxisIndex: 'none'
              },
              restore: {},
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'time',
            boundaryGap: false
          },
          yAxis: {
            type: 'value'
          },
          dataZoom: [{
            type: 'inside'
          }, {}],
          series: []
        }

        let selectedParamIds = []
        let paramIdParamMap = {}
        this.selectedParams.forEach(param => {
          selectedParamIds.push(param.id)
          paramIdParamMap[param.id] = param
          option.series.push({
            name: `${param.paraName}`,
            paramId: param.id,
            type: 'line',
            sampling: 'lttb',
            showSymbol: false,
            data: []
          })
        })
        this.chart.obj = this.$echartsUtil.initEChart(document.querySelector(`.charts-box-${this.dkey}`), option)
      },
      /**
       * 查询表格数据
       */
      async queryByCondition (current) {
        this.chart.page.current = current
        let size = this.chart.page.size

        let {
          timeType,
          timeRange,
          dataType
        } = this.searchCondition
        const selectedParams = this.selectedParams
        let searchStartDate = new Date(timeRange[0])
        let searchEndDate = new Date(timeRange[1])
        /* 获取数据总页数 */
        this.chart.page.total = Math.ceil((searchEndDate.getTime() - searchStartDate.getTime()) / (size * 86400000))

        /* 根据当前页数计算时间 */
        let startDate = null
        let endDate = null

        if (current === 1) {
          /* 如果当前为第一页 */
          startDate = searchStartDate
          endDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(startDate, size))
          if (searchEndDate.getTime() < endDate.getTime()) {
            /* 如果endTime晚于查询结束时间 */
            endDate = searchEndDate
          }
          if (this.chart.page.total !== 1) {
            this.chart.isLoading = true
          }
        } else if (current === this.chart.page.total) {
          /* 如果当前为最后一页 */
          startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
          endDate = searchEndDate
          this.chart.isLoading = false
        } else {
          /* 如果为中间页 */
          startDate = this.$dateUtil.getStartOfDay(this.$dateUtil.plusDay(searchStartDate, size * (current - 1)))
          endDate = this.$dateUtil.plusDay(startDate, size)
        }
        // this.$toastUtil.showMessage(`查询时间范围（${this.$dateUtil.formatByDefault(startDate)}==>${this.$dateUtil.formatByDefault(endDate)}）`, 'success', 10000)

        /* 根据查询时间进行参数查询 */
        let paramIds = selectedParams.map(item => {
          return item.id
        })
        let promise = await ParamDataModel.queryForEcharts(this.satellite.id, paramIds, dataType, timeType
          , [this.$dateUtil.formatByDefault(startDate), this.$dateUtil.formatByDefault(endDate)])
        if (!promise.data.status) {
          this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
          return
        }
        let data = JSON.parse(pakoUtil.unzip(promise.data.info))
        this.appendDataToChart(data)

        if (this.chart.page.current !== this.chart.page.total) {
          await this.queryByCondition(++current)
        }
      },
      /**
       * 格式化echartsToolTipsInfo
       */
      echartsToolTipsFormatter (params, ticket, callback) {
        if (!params) {
          return ''
        }
        let paramLength = params.length
        if (!paramLength) {
          return
        }
        let formattedTime = params[0].axisValueLabel
        let tipString = `${formattedTime}<br/>`
        for (let i = 0; i < paramLength; i++) {
          let param = params[i]
          let data = param.data
          tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`
          tipString += (`${param.seriesName} : ${data[2]}<br/>`)
        }
        return tipString
      },
      /**
       * 追加数据到Echarts当中
       */
      appendDataToChart (allData) {
        console.log(allData)
        let series = this.chart.obj.getOption().series
        series.forEach(seriesItem => {
          seriesItem.data = seriesItem.data.concat(allData[seriesItem.paramId])
        })
        console.log(series)
        this.chart.obj.setOption({
          series: series
        })
      }
    }
  }
</script>

<style lang="scss">
//.component-chart-box {
//  width: 100% !important;
//  height: 360px;
//  margin-bottom: 10px;

  .charts-box-item {
    width: 100% !important;
    height: 360px;
  }
//}
</style>
