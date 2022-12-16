<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <FunctionPageHeader
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
      @onNameChange="onNameChange"
      :tabNamesMaps="tabNamesMaps"
    >
      <template #header-title-right>
        <el-switch
          v-model="isInOrbit"
          active-text="在轨"
          inactive-text="测试"
          @change="changeSwitch"
        ></el-switch>
      </template>
    </FunctionPageHeader>

    <!-- 搜索栏 -->
    <SearchBar
      class="search-bar-container"
      id="data-query-SearchBar"
      :selected="selected"
      @tableComponentName="tableComponentName"
    />

    <ToolBar rightAlign="right" id="data-query-ToolBar">
      <div slot="right">
        <el-button @click="showCurveGrouping" v-if="comName === 'ParamTable'"
          >分组</el-button
        >
      </div>
    </ToolBar>

    <!-- table -->
    <div style="background-color: #ffffff" class="table">
      <component
        :is="comName"
        v-bind="componentProps"
        :height="containerHeight"
      ></component>
      <!-- <Pagination v-if="displayType === 'table'" class="pagination" /> -->
    </div>

    <!-- QueryChart -->
    <div style="background-color: #ffffff" class="param-query-chart">
      <ParamQueryChart />
    </div>

    <!-- <ResultTable
      class="telemetry-frame-table"
      :selected="selected"
      :style="checkStyle"
    /> -->

    <!-- 数据导出 -->
    <DataExportDialog />

    <!-- 参数Table -->
    <!-- <param-query-table
      class="display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"
    /> -->

    <!-- 参数Echarts -->
    <!-- <param-query-chart
      class="display-container"
      :default-page-height="pageHeight"
      :style="checkStyle"
    /> -->

    <!-- 参数导出 -->
    <!-- <param-query-export /> -->

    <!-- 曲线分组窗口 -->
    <CurveGroupingModal :visible.sync="curveGroupingVisible" />
  </div>
</template>

<script>
import { mapState } from "vuex";
import FunctionPageHeader from "components/FunctionPageHeader";
import SearchBar from "./components/SearchBar";
import ParamQueryTable from "./components/ParamQueryTable";
import ParamQueryChart from "./components/ParamQueryChart";
import ParamQueryExport from "./components/ParamQueryExport";
import DataExportDialog from "./components/DataExportDialog";
import ResultTable from "./components/ResultTable";
import ParamTable from "./components/ParamTable";
import Pagination from "./components/Pagination";
import CurveGroupingModal from "./components/CurveGroupingModal";
import ToolBar from "./components/ToolBar";
import OrderRelevance from "./components/OrderRelevance";

export default {
  components: {
    FunctionPageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryChart,
    ParamQueryExport,
    ResultTable,
    DataExportDialog,
    ParamTable,
    Pagination,
    CurveGroupingModal,
    ToolBar,
    OrderRelevance,
  },
  data() {
    return {
      pageHeight: 0,
      selected: {},
      isInOrbit: true,
      comName: "",
      tabNamesMaps: {
        数据查询: ["参数查询"],
        数据统计: ["xxxx", "yyyy"],
      },
      curveGroupingVisible: false,
    };
  },
  mounted() {
    this.onPageHeaderHeightChange(1);
  },
  methods: {
    showCurveGrouping() {
      this.curveGroupingVisible = true;
    },
    tableComponentName(name) {
      this.comName = name;
      console.log(this.comName, "this.comName");
    },
    onNameChange(value) {
      this.selected = value;
      this.$set(this.selected, "isInOrbit", this.isInOrbit);
    },
    onPageHeaderHeightChange(height) {
      this.pageHeight = height;
    },
    /**
     * value: true-在轨 false-测试
     */
    changeSwitch(value) {
      if (value) {
        this.tabNamesMaps = {
          数据查询: ["参数查询"],
          数据统计: ["xxxx", "yyyy"],
        };
      } else {
        this.tabNamesMaps = {
          数据查询: [
            "参数查询",
            "指令查询",
            "帧查询",
            "包查询",
            "参数关联查询",
            "指令关联查询",
          ],
          数据统计: ["xxxx", "yyyy"],
        };
      }
    },
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
    }),
    checkStyle() {
      return {
        "--page-header-height": this.pageHeight + "px",
      };
    },
    containerHeight() {
      let SearchBarHeight =
        document.getElementById("data-query-SearchBar")?.clientHeight || 0;

      let ToolBarHeight =
        document.getElementById("data-query-ToolBar")?.clientHeight || 0;

      let mainHeight = document.querySelector(".el-main")?.clientHeight || 0;
      return (
        mainHeight - ToolBarHeight - SearchBarHeight - this.pageHeight - 50
      );
    },
    componentProps() {
      let currentSelectProps = {};
      switch (this.comName) {
        case "ParamTable":
          currentSelectProps = {
            height: this.containerHeight,
          };
          break;
        case "B":
          currentSelectProps = {};
          break;
      }
      return {
        currentSelectProps,
      };
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.search-bar-container {
  width: 100%;
  height: 72px;
}

.param-query-chart {
  // height: calc(100vh - 207px);
}

.display-container {
  width: 99%;
  height: calc(100vh - (167px + var(--page-header-height))) !important;
  margin-top: 3px;
  padding: 0 10px 0 10px;
  border: 1px solid #ebeef5;
  background-color: #fff;
}

.telemetry-frame-table {
  width: 100%;
  height: calc(100vh - (117px + var(--page-header-height))) !important;
  margin-top: 3px;
  border: 1px solid #ebeef5;
}

.table {
  position: relative;
  width: 100%;
}
.pagination {
  position: fixed;
  bottom: 10px;
  right: 0;
  width: 93%;
}
</style>
