<template>
  <div v-if="displayType === 'chart'" class="chart-box">
    <div v-if="chartGroupList.length === 0 || showGroup" id="paramQueryChart" />

    <div v-if="chartGroupList.length > 0 && !showGroup">
      <div class="echarts-box-list" :style="checkStyle">
        <div v-if="eChartList.length > 0" class="charts-item">
          <span class="query-chart-title">未分组</span>
          <echart-component :selected-params="eChartList" dkey="default" />
        </div>
        <div
          v-for="(item, index) in chartGroupList"
          :key="index"
          class="charts-item"
        >
          <span class="query-chart-title">{{ item.name }}</span>
          <echart-component :dkey="index + ''" :selected-params="item.params" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from "vuex";
import ParamDataModel from "api/sat-telemetry/ParamDataModel";
import EchartComponent from "views/paramQuery/components/EchartComponent";
import { cloneDeep } from "lodash";
import heightMinix from "utils/heightMinix";

export default {
  mixins: [heightMinix],
  props: ["defaultPageHeight"],
  data() {
    return {
      chart: {
        obj: null,
        page: {
          size: 3,
          total: 0,
          current: 0,
        },
      },
      // eChart分组
      chartGroupList: [],
      // 临时保存分组
      shortList: [],
      // 当前需显示的chart
      eChartList: [],
      shortChartList: [],
      chartVisible: false,
      groupVisible: false,
      groupForm: {},
    };
  },
  components: {
    EchartComponent,
  },
  created() {
    this.$EventBus.$on("onParamChartQuery", () => {
      this.$nextTick(() => {
        this.initChart();
        this.queryByCondition(1);
      });
    });
  },
  beforeDestroy() {
    this.$EventBus.$off("onParamChartQuery");
  },
  methods: {
    initChart() {
      if (this.chart.obj) {
        this.chart.obj.clear();
      }
      let option = {
        grid: {
          top: "10%",
        },
        legend: {
          top: "5%",
          type: "scroll",
          animation: false,
          width: "80%",
          align: "right",
          selector: [
            {
              type: "all or inverse",
              title: "全选",
            },
            {
              type: "inverse",
              title: "反选",
            },
          ],
        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
            label: {
              show: false,
            },
          },
          enterable: true,
          formatter: this.echartsToolTipsFormatter,
          extraCssText: "max-height:50%;overflow:auto",
          showDelay: 0,
        },
        toolbox: {
          top: 20,
          right: 60,
          orient: "vertical",
          dataZoom: [],
          feature: {
            dataZoom: {
              yAxisIndex: "none",
            },
            restore: {},
            saveAsImage: {},
          },
        },
        xAxis: {
          type: "time",
          boundaryGap: false,
        },
        yAxis: {
          type: "value",
        },
        dataZoom: [
          {
            type: "slider",
            show: true,
          },
          {
            type: "inside",
          },
          {
            type: "slider",
            show: true,
            yAxisIndex: 0,
            height: "80%",
            left: "4%",
          },
        ],
        series: [],
      };

      let selectedParamIds = [];
      let paramIdParamMap = {};
      this.searchCondition.selectedParams.forEach((param) => {
        selectedParamIds.push(param.id);
        paramIdParamMap[param.id] = param;
        option.series.push({
          name: `${param.paraCode}_${param.paraName}`,
          paramId: param.id,
          type: "line",
          sampling: "lttb",
          showSymbol: false,
          data: [],
        });
      });

      this.chart.obj = this.$echartsUtil.initEChart(
        document.getElementById("paramQueryChart"),
        option
      );
    },
    /**
     * 查询表格数据
     */
    async queryByCondition(current) {
      this.chart.page.current = current;
      const size = this.chart.page.size;

      let { timeType, timeRange, dataType, selectedParams } =
        this.searchCondition;

      let searchStartDate = new Date(timeRange[0]);
      let searchEndDate = new Date(timeRange[1]);
      /* 获取数据总页数 */
      this.chart.page.total = Math.ceil(
        (searchEndDate.getTime() - searchStartDate.getTime()) /
          (size * 86400000)
      );
      /* 根据当前页数计算时间 */
      let startDate = null;
      let endDate = null;

      if (current === 1) {
        /* 如果当前为第一页 */
        // 清除echarts之前的options
        this.initChart();
        // 查询查询时间范围
        startDate = searchStartDate;
        endDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(startDate, size)
        );
        if (endDate.getTime() > searchEndDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate;
        }
        this.$EventBus.$emit("switchLoading", "chart", true);
      } else if (current === this.chart.page.total) {
        /* 如果当前为最后一页 */
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        );
        endDate = searchEndDate;
      } else {
        /* 如果为中间页 */
        startDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(searchStartDate, size * (current - 1))
        );
        endDate = this.$dateUtil.plusDay(startDate, size);
      }
      // this.$toastUtil.showMessage(`查询时间范围（${this.$dateUtil.formatByDefault(startDate)}==>${this.$dateUtil.formatByDefault(endDate)}）`, 'success', 10000)

      /* 根据查询时间进行参数查询 */
      let paramIds = selectedParams.map((item) => {
        return item.id;
      });
      let promise = await ParamDataModel.queryForEcharts(
        // this.satellite.id,
        '2',
        paramIds,
        dataType,
        timeType,
        [
          this.$dateUtil.formatByDefault(startDate),
          this.$dateUtil.formatByDefault(endDate),
        ]
      );
      if (!promise.data.status) {
        this.$toastUtil.showMessage(
          `参数历史查询失败，原因：${promise.data.msg}`
        );
        this.$EventBus.$emit("switchLoading", "chart", false);
        return;
      }
      let data = promise.data.info;
      this.appendDataToChart(data);

      if (this.chart.page.current < this.chart.page.total) {
        await this.queryByCondition(++current);
      } else {
        this.$EventBus.$emit("switchLoading", "chart", false);
      }
    },
    /**
     * 追加数据到Echarts当中
     */
    appendDataToChart(allData) {
      let series = this.chart.obj.getOption().series;
      console.log(this.chart.obj, "this.chart.obj");
      series.forEach((seriesItem) => {
        seriesItem.data = seriesItem.data.concat(allData[seriesItem.paramId]);
      });
      this.chart.obj.setOption({
        series: series,
      });
      this.initGroup();
    },
    /**
     * 格式化echartsToolTipsInfo
     */
    echartsToolTipsFormatter(params, ticket, callback) {
      if (!params) {
        return "";
      }
      let paramLength = params.length;
      if (!paramLength) {
        return;
      }
      let formattedTime = params[0].axisValueLabel;
      let tipString = `${formattedTime}<br/>`;
      for (let i = 0; i < paramLength; i++) {
        let param = params[i];
        let data = param.data;
        tipString += `<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background:${params[i].color}'></span>`;
        tipString += `${param.seriesName} : ${data[2]}<br/>`;
      }
      return tipString;
    },
    // 初始化分组
    initGroup() {
      const { selectedParams = [] } = this.searchCondition;
      this.eChartList = cloneDeep(selectedParams);
      this.shortChartList = cloneDeep(selectedParams);
    },
    chartGroup() {
      const { selectedParams = [] } = this.searchCondition;
      if (selectedParams.length <= 2) {
        this.$message.warning("数据量小，暂不支持分组");
        return;
      }
      this.chartVisible = true;
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.dataQuery.satellite,
      searchCondition: (state) => state.dataQuery.searchCondition,
      displayType: (state) => state.dataQuery.displayType,
    }),
    ...mapGetters(["showGroup"]),
    checkStyle() {
      return {
        "--page-header-height": this.defaultPageHeight + "px",
      };
    },
  },
  watch: {
    showGroup(newData) {
      if (newData) this.shortList = [];
    },
    defaultPageHeight() {
      this.chart.obj?.resize();
    },
  },
};
</script>

<style lang="scss" rel="stylesheet/scss">
.chart-box {
  position: relative;
  height: 100%;

  .query-chart-title {
    font-size: 14px;
    margin: 5px 0;
    font-weight: bold;
  }

  .chart-set-button {
    position: absolute;
    left: 1%;
    top: 1.6%;
  }

  #paramQueryChart {
    width: 100%;
    height: 100%;
  }

  .echarts-box-list {
    width: 100%;
    height: calc(100vh - (180px + var(--page-header-height)));
    overflow-y: scroll;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;

    .charts-item {
      width: 49%;
    }
  }
}
</style>
