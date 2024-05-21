<template>
  <div>
    <el-dialog
      :visible.sync="dialogVisible"
      custom-class="alarm-chart-dialog"
      append-to-body
      destroy-on-close
      :modal="false"
    >
      <template slot="title">
        <title-box iconUrl="key" :titleCn="queryParams.title" />
      </template>
      <div id="charts-box-screen-alarm"></div>
    </el-dialog>
  </div>
</template>

<script>
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import TitleBox from './TitleBox.vue'
import moment from 'moment'

export default {
  components: {
    TitleBox,
  },
  data() {
    return {
      dialogVisible: false,
      queryParams: {},
      chart: null,
    }
  },
  methods: {
    initChart() {
      if (this.chart) {
        this.chart.clear()
      }
      let option = {
        grid: {
          top: '5%',
          bottom: '26%',
          left: '18%',
          right: '10%',
        },
        legend: {
          top: '0%',
          type: 'scroll',
          animation: false,
          // width: '80%',
          align: 'right',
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
          itemSize: 10,
          iconStyle: {
            borderColor: '#FFFFFF',
          },
          feature: {
            dataZoom: {
              yAxisIndex: 'none',
            },
            restore: {},
            saveAsImage: {},
          },
        },
        xAxis: {
          type: 'time',
          boundaryGap: false,
          axisTick: {
            show: true, // 显示刻度线
            inside: true, // 刻度线是否朝内
            lineStyle: {
              color: '#00C2C2', // 设置刻度线颜色
              width: 2, // 设置刻度线宽度
              length: 3, // 设置刻度线长度
              type: 'solid', // 刻度线类型，默认为实线，可选：'solid', 'dashed', 'dotted'
            },
          },
          axisLabel: {
            rotate: 25,
          },
        },
        yAxis: {
          type: 'value',
          splitLine: {
            show: false,
          },
        },
        dataZoom: [
          {
            type: 'inside',
            start: 0,
            end: 100,
          },
          {
            bottom: '3%',
            type: 'slider',
            start: 0,
            end: 100,
            height: '6%',
            showDetail: false,
          },
        ],
        series: [
          {
            // name: '',
            paramId: this.queryParams.id,
            type: 'line',
            sampling: 'lttb',
            showSymbol: false,
            lineStyle: {
              color: '#f57136',
            },
            data: [],
          },
        ],
      }
      this.chart = this.$echartsUtil.initEChart(
        document.getElementById('charts-box-screen-alarm'),
        option
      )
    },
    /**
     * 根据当前时间获取前后5分钟的时间，
     */
    getTimeRange(insertTime) {
      const startDateFormat = this.$dateUtil.plusSecond(insertTime, -5 * 60, 'string')
      const endDateFormat = this.$dateUtil.plusSecond(insertTime, 5 * 60, 'string')
      return [startDateFormat, endDateFormat]
    },
    /**
     * 查询表格数据
     */
    async queryByCondition() {
      const paramIds = JSON.parse(this.queryParams.paramInfo)
      const timeRange = this.getTimeRange(this.queryParams.insertTime)
      let promise = await ParamDataModel.queryForEcharts(
        null,
        paramIds,
        [1, 2],
        1,
        timeRange
      )
      if (!promise.data.status) {
        this.$toastUtil.showMessage(`参数历史查询失败，原因：${promise.data.msg}`)
      } else {
        // 最后一次，根据新 option 创建所有新组件
        const option = this.chart.getOption()
        option.series.forEach((seriesItem) => {
          seriesItem.data = seriesItem.data.concat(
            Object.values(promise.data.info)[0] || []
          )
        })
        this.chart.setOption(option, true)
      }
    },
    /**
     * 格式化echartsToolTipsInfo
     */
    echartsToolTipsFormatter(params) {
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
        tipString += `${data[2]}<br/>`
      }
      return tipString
    },
  },

  mounted() {
    this.$EventBus.$on('openAlarmChart', (item) => {
      this.queryParams = item
      this.dialogVisible = true
      this.$nextTick(() => {
        this.initChart()
        this.queryByCondition()
      })
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('openAlarmChart')
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog) {
  position: absolute;
  width: 390px;
  left: 402px;
  bottom: 154px;
  background: #1b1b1bb2;
  backdrop-filter: blur(8px);
  .el-dialog__header {
    position: relative;
    height: 29px;
    padding: 12px;
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      width: calc(100% - 4px);
      height: 5px;
      border-top: 1px solid #fff;
      border-left: 2px solid #fff;
      border-right: 2px solid #fff;
    }
    .title-cn {
      max-width: 238px;
      font-size: 12px;
      line-height: 16px;
    }
  }
  .el-dialog__body {
    height: 168px;
    padding: 12px 12px 6px;
    &::before {
      content: '';
      position: absolute;
      left: 0;
      bottom: 0;
      width: calc(100% - 4px);
      height: 5px;
      border-bottom: 1px solid #fff;
      border-left: 2px solid #fff;
      border-right: 2px solid #fff;
    }
    #charts-box-screen-alarm {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
