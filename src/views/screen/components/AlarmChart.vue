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
          left: '15%',
          right: '8%',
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
     * 根据当前时间获取前后3.5天的时间，
     * 如果后3.5天晚于当前时间，则查询当前时间前7天的数据
     */
    getTimeRange(insertTime) {
      const startDateFormat = this.$dateUtil.plusSecond(insertTime, -10 * 60, 'string')
      const endDateFormat = this.$dateUtil.plusSecond(insertTime, 10 * 60, 'string')
      this.timeRange = [startDateFormat, endDateFormat]
    },
    /**
     * 查询表格数据
     */
    async queryByCondition() {
      let promise = await ParamDataModel.queryForEcharts(
        this.mockQueryParams.satelliteId,
        this.mockQueryParams.paramIds,
        this.mockQueryParams.paramTypes,
        this.mockQueryParams.timeType,
        this.timeRange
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
      this.getTimeRange('2024-04-27 16:26:34')
      this.dialogVisible = true
      // item:
      // {
      //   id: '1784137048739782657',
      //   type: 2,
      //   title: '微厘S8_太阳电池阵输出电流--异常判断',
      //   message:
      //     '**太阳电池阵输出电流--异常判断**\n\n星上时间：2024-04-27 16:26:31\n\n判读次数：3\n\n满足判读公式：NS021_太阳电池阵输出电流在(12,18)内 并且 ZA003_B5:进入地影区标志在列表 (0`-阳照区`)中 并且 ZD044_正Y侧太阳帆板对日指向角 在(-99,30)内\n\n参数详情：\n\n> NS021 : 12.6738A(0x7A)\n\n> ZA003 : 0-阳照区(0x00)\n\n> ZD044 : 28.4998度(0x0F)\n\n',
      //   insertTime: '2024-04-27 16:26:34',
      //   msgType: 4,
      // }
      this.mockQueryParams = {
        satelliteId: '12',
        paramIds: ['1486240969715118085'],
        paramTypes: [1, 2],
        timeType: 1,
        searchTimeRange: ['2024-04-21 14:02:32', '2024-04-22 14:02:32'],
        showErrorSatelliteTimeData: false,
      }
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
