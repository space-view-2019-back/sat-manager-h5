<template>
  <div v-if="displayType === 'table'">
    <vxe-grid
      size="small"
      ref="paramTable"
      :height="height"
      show-overflow="tooltip"
      show-header-overflow="tooltip"
      class="data-table"
      v-loading.body="isLoading"
      element-loading-background="rgba(255, 255, 255, 0.8)"
      element-loading-spinner="el-icon-loading"
      element-loading-text="参数查询中..."
    >
      <template #pager>
        <vxe-pager
          background
          size="small"
          :loading="isLoading"
          :current-page="tablePage.currentPage"
          :page-size="tablePage.pageSize"
          :total="tablePage.pageCount"
          align="center"
          :layouts="[
            'PrevPage',
            'JumpNumber',
            'NextPage',
            'FullJump',
            'PageCount',
          ]"
          @page-change="handlePageChange"
        >
          <template #right>
            <div class="page-slot">
              <el-select
                filterable
                allow-create
                default-first-option
                @change="changePageSize"
                :value="tablePage.pageSize"
                size="mini"
                style="width: 100px"
              >
                <el-option
                  v-for="item in tablePage.pageSizes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
              <span>当前页共{{ tablePage.totalResult }}条数据</span>
            </div>
          </template>
        </vxe-pager>
      </template>
    </vxe-grid>

    <!-- canvas used to compute column title width ,invisible -->
    <canvas v-show="false" />
  </div>
</template>

<script>
import { mapState } from "vuex";
import dateUtil from "utils/dateUtil";
import ParamDataModel from "api/sat-telemetry/ParamDataModel";
import threadUtil from "utils/threadUtil";
export default {
  props: {
    height: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      options: {
        showRawValue: false,
        showParamValueDetail: true,
        showSatelliteTime: true,
        showInsertTime: true,
      },
      isLoading: false,
      data: [],
      page: {
        size: 1,
        total: 0,
        current: 0,
      },
      canvasDom: null,
      tablePage: {
        // 全部
        total: 0,
        currentPage: 1,
        pageCount: 1,
        totalResult: 0,
        pageSize: 1,
        pageSizes: [
          { label: "1天/页", value: 1 },
          { label: "2天/页", value: 2 },
        ],
      },
    };
  },
  mounted() {
    this.$EventBus.$on("onParamTableQuery", () => {
      this.$nextTick(() => {
        this.queryByCondition(1);
      });
    });
  },
  beforeDestroy() {
    this.$EventBus.$off("onParamTableQuery");
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
      searchCondition: (state) => state.dataQuery.searchCondition,
    }),
    /**
     * 获取table显示的paraValue
     */
    getParaValue() {
      return function (rowData, paramId) {
        let paramData = rowData[paramId];
        if (!paramData) {
          return "";
        }

        let paraValue = "";
        let { showRawValue, showParamValueDetail } = this.options;
        let { rawValue, paramValueDetail } = paramData;
        if (showParamValueDetail) {
          paraValue = paramValueDetail;
          if (showRawValue) {
            paraValue += `(0x${rawValue})`;
          }
        } else {
          if (showRawValue) {
            paraValue += `0x${rawValue}`;
          }
        }

        let errorFlagMap = {
          1: "阈值错误",
          2: "阈值错误",
          3: "阈值错误",
          4: "随时间变化错误",
          5: "随时间变化错误",
          6: "随时间变化错误",
          7: "关联计算错误",
        };
        let errorFlag = paramData.errorFlag;
        if (errorFlag) {
          paraValue += `(${errorFlagMap[errorFlag]})`;
        }
        return paraValue;
      };
    },
    /**
     * 为异常的参数工程值添加标识
     */
    getParaValueStyle() {
      return function (rowData, param) {
        const paramId = param.id;
        let paramData = rowData[paramId];
        if (!paramData) {
          return "";
        }
        let errorFlag = paramData.errorFlag;
        let style = {};
        style.whiteSpace = "pre-wrap";
        style.textAlign = param.paraName === "指令上注信息" ? "left" : "center";
        if (errorFlag) {
          style.color = "rgba(255, 0, 0, 0.63)";
        }
        return style;
      };
    },
    /**
     * 计算列宽
     */
    getColumnWidth() {
      return function (paraName) {
        if (paraName === "指令上注信息") {
          return 600;
        }
        const font =
          "700 13px -apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,Hiragino Sans GB,Microsoft YaHei,Helvetica Neue,Helvetica,Arial,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol";
        // 计算出的长度 + table cell padding 20px + 1px余量
        return Math.ceil(this.getTextWidth(paraName, font)) + 20 + 1;
      };
    },
    getTableHeight() {
      let routerViewContainer = this.innerHeight;
      return routerViewContainer - (250 + this.defaultPageHeight);
    },
  },
  methods: {
    /**
     * 页码改变事件
     */
    async handlePageChange({ currentPage }) {
      this.computePageCount(this.timeRange);
      this.executeTableQuery(currentPage);
    },
    /**
     * 页码大小改变
     */
    changePageSize(value) {
      const pageSize = parseInt(value);
      if (pageSize && !isNaN(pageSize)) {
        this.tablePage.pageSize = pageSize;
      } else {
        this.$toastUtil.showMessage(
          "页码设置格式不规范，必须以数字开头",
          "warning"
        );
        this.tablePage.pageSize = 1;
        return;
      }
      this.queryByCondition(this.tablePage.currentPage);
    },
    /**
     * 生产表格列
     */
    produceColumns() {
      if (!this.$refs.paramTable) {
        setTimeout(() => {
          this.produceColumns();
        }, 500);
        return;
      }
      const cols = [];
      /* 序号列 */
      cols.push({
        title: "序号",
        type: "seq",
        align: "center",
        minWidth: "60",
        resizable: true,
      });
      /* 根据搜索条件决定第二列是显示星上时间还是插入时间 */
      const timeType = this.searchCondition.timeType;
      if (timeType === 1) {
        cols.push({
          title: "星上时间",
          field: "satelliteTime",
          align: "center",
          minWidth: "150",
          resizable: true,
        });
      } else if (timeType === 2) {
        cols.push({
          title: "插入时间",
          field: "insertTime",
          align: "center",
          minWidth: "150",
          resizable: true,
        });
      }
      /* 生产参数信息列 */
      console.log(this.searchCondition, "this.searchCondition");
      this.searchCondition.selectedParams.forEach((param) => {
        const paraName = param.paraCode
          ? `${param.paraCode}_${param.paraName}`
          : param.paraName;
        /* 参数或指令内容 */
        cols.push({
          align: "center",
          minWidth: this.getColumnWidth(paraName),
          resizable: true,
          title: paraName,
          slots: {
            default: ({ row, column }) => {
              return [
                <div
                  style={this.getParaValueStyle(row, param)}
                  domPropsInnerHTML={this.getParaValue(row, param.id)}
                />,
              ];
            },
          },
        });

        /* 参数或指令插入时间 */
        if (
          paraName !== "指令上注信息" &&
          timeType === 1 &&
          this.options.showInsertTime
        ) {
          const title = `${paraName}_插入时间`;
          cols.push({
            align: "center",
            minWidth: this.getColumnWidth(title),
            resizable: true,
            title: title,
            slots: {
              default: ({ row, column }) => {
                return [<div>{row[param.id] && row[param.id].insertTime}</div>];
              },
            },
          });
        }

        /* 参数或指令星上时间 */
        if (
          paraName !== "指令上注信息" &&
          timeType === 2 &&
          this.options.showSatelliteTime
        ) {
          const title = `${paraName}_星上时间`;
          cols.push({
            align: "center",
            minWidth: this.getColumnWidth(title),
            resizable: true,
            title: title,
            slots: {
              default: ({ row, column }) => {
                return [
                  <div>{row[param.id] && row[param.id].satelliteTime}</div>,
                ];
              },
            },
          });
        }
      });
      this.$refs.paramTable.reloadColumn(cols);
    },

    /**
     * 查询表格数据
     */
    async queryByCondition(current) {
      // this.$EventBus.$emit("switchLoading", "table", true);
      this.produceColumns();
      this.isLoading = true;
      this.page.current = current;
      let size = this.page.size;

      let {
        timeType,
        timeRange,
        dataType,
        isShowInstructionInfo,
        selectedParams,
        accurateSatelliteTime,
      } = this.searchCondition;

      if (!timeRange || timeRange.length !== 2) {
        this.$toastUtil.showMessage("未选择查询时间范围！", "error");
        return;
      }
      if (!selectedParams || selectedParams.length === 0) {
        this.$toastUtil.showMessage("未选择查询参数！", "error");
        return;
      }

      /* 设置table显示选项默认值 */
      if (timeType === 1) {
        this.options.showSatelliteTime = true;
        this.options.showInsertTime = false;
      } else if (timeType === 2) {
        this.options.showSatelliteTime = false;
        this.options.showInsertTime = true;
      }

      let searchStartDate = new Date(timeRange[0]);
      let searchEndDate = new Date(timeRange[1]);
      /* 获取数据总页数 */
      this.page.total = Math.ceil(
        (dateUtil.getEndOfDay(searchEndDate).getTime() -
          dateUtil.getStartOfDay(searchStartDate).getTime()) /
          (size * 86400000)
      );

      /* 根据当前页数计算时间 */
      let startDate = null;
      let endDate = null;

      if (current === 1) {
        /* 如果当前为第一页 */
        startDate = searchStartDate;
        endDate = this.$dateUtil.getStartOfDay(
          this.$dateUtil.plusDay(startDate, size)
        );
        if (searchEndDate.getTime() < endDate.getTime()) {
          /* 如果endTime晚于查询结束时间 */
          endDate = searchEndDate;
        }
      } else if (current === this.page.total) {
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
      let paramIds = selectedParams.map((item) => item.id);
      let promise = await ParamDataModel.queryForTable(
        // this.satellite.id,
        "2",
        paramIds,
        dataType,
        timeType,
        [
          this.$dateUtil.formatByDefault(startDate),
          this.$dateUtil.formatByDefault(endDate),
        ],
        isShowInstructionInfo,
        accurateSatelliteTime
      );
      if (!promise.data.status) {
        this.$toastUtil.showMessage(
          `参数历史查询失败，原因：${promise.data.msg}`
        );
        return;
      }
      let data = promise.data.info;
      if (!Object.keys(data).length) {
        this.$toastUtil.showMessage(
          `${this.$dateUtil.formatByDefault(
            startDate
          )}到${this.$dateUtil.formatByDefault(endDate)}之间无历史参数数据！`,
          "warning",
          10000
        );
      }
      this.$refs.paramTable.reloadData(data);
      await threadUtil.sleep(100);
      this.$refs.paramTable.scrollTo(0, 0);
      this.isLoading = false;
      this.$EventBus.$emit("switchLoading", "table", false);
    },
    /**
     * 使用Canvas计算字符宽度
     *
     * @param  text 待计算字符
     * @param  font 字体样式 (例如："bold 14px verdana").
     */
    getTextWidth(text, font) {
      if (!this.canvasDom) {
        this.canvasDom = document.getElementsByTagName("canvas")[0];
      }
      let context = this.canvasDom.getContext("2d");
      context.font = font;
      return context.measureText(text).width;
    },
    mockList(size) {
      return new Promise((resolve) => {
        const list = [];
        for (let index = 0; index < size; index++) {
          list.push({
            f1: "云天/批次1/YT-1A",
            f2: "2022-11-22 15:00:00",
            f3: "9124R(0x23A4)",
            f4: "9124R(0x23A4)",
            f5: "数传固存完全擦除模板 2022-12-08 12:20:30,指令上注成功数传固存完全擦除模板 2022-12-08 01:32:44,前判完成数传固存完全擦除模板 2022-12-08 01:32:44,后判完成",
            f6: "",
          });
        }
        resolve(list);
      });
    },
  },
  watch: {
    options: {
      deep: true,
      handler(newVal, oldVal) {
        this.produceColumns();
      },
    },
  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.pagination-container {
  padding-top: 6px;
  display: flex;
  justify-content: center;
}

.data-table {
  max-height: calc(100vh - 255px) !important;
  /* 取消设置table中td最高高度 */
  /deep/ .vxe-cell {
    max-height: unset !important;
  }
}
</style>
