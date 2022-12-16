<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <FunctionPageHeader
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
      @onNameChange="onNameChange"
      :tabNamesMaps="tabNamesMaps"
    >
      <template #header-title-right>
        <div class="toggle-btn" @click="changeSwitch">
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconqiehuan" />
          </svg>
          {{ isInOrbit ? '在轨' : '测试' }}
        </div>
      </template>
    </FunctionPageHeader>

    <!-- 搜索栏 -->
    <SearchBar
      class="search-bar-container"
      id="data-query-SearchBar"
      :selected="selected"
      @tableComponentName="tableComponentName"
    />

    <!-- <ToolBar rightAlign="right" id="data-query-ToolBar">
      <div slot="right">
        <el-button @click="showCurveGrouping" v-if="comName === 'ParamTable'">
          分组
        </el-button>
      </div>
    </ToolBar> -->

    <!-- <ResultTable class="telemetry-frame-table" :selected="selected" :style="checkStyle" /> -->
    <component
      :is="compName"
      class="telemetry-frame-table"
      :selected="selected"
      :style="checkStyle"
      :height="containerHeight"
    ></component>

    <!-- 数据导出 -->
    <DataExportDialog />

    <!-- QueryChart -->
    <div style="background-color: #ffffff" class="param-query-chart">
      <ParamQueryChart />
    </div>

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
import { mapState } from 'vuex'
import FunctionPageHeader from 'components/FunctionPageHeader'
import SearchBar from './components/SearchBar'
import ParamQueryTable from './components/ParamQueryTable'
import ParamQueryChart from './components/ParamQueryChart'
import ParamQueryExport from './components/ParamQueryExport'
import DataExportDialog from './components/DataExportDialog'
import ResultTable from './components/ResultTable'
import ParamTable from './components/ParamTable'
import PackageTable from './components/PackageTable'
import InstructionTable from './components/InstructionTable'
import { nameComponentMaps } from './config/nameComponentMaps'
import OrderRelevance from './components/OrderRelevance'
import ToolBar from './components/ToolBar'
import CurveGroupingModal from './components/CurveGroupingModal'
import store from 'store/store'

export default {
  components: {
    FunctionPageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryChart,
    ParamQueryExport,
    ResultTable,
    ParamTable,
    PackageTable,
    InstructionTable,
    DataExportDialog,
    ParamTable,
    CurveGroupingModal,
    ToolBar,
    OrderRelevance,
  },
  data() {
    return {
      pageHeight: 0,
      selected: {},
      compName: '',
      isInOrbit: true,
      comName: '',
      tabNamesMaps: {
        数据查询: ['参数查询'],
        数据统计: ['xxxx', 'yyyy'],
      },
      curveGroupingVisible: false,
    }
  },
  mounted() {
    this.onPageHeaderHeightChange(1)
  },
  methods: {
    showCurveGrouping() {
      this.curveGroupingVisible = true
    },
    tableComponentName(name) {
      this.comName = name
      console.log(this.comName, 'this.comName')
    },
    onNameChange(value) {
      this.selected = value
      this.$set(this.selected, 'isInOrbit', this.isInOrbit)
      this.compName = nameComponentMaps[value.name].tableComponentName
    },
    onPageHeaderHeightChange(height) {
      this.pageHeight = height
    },
    /**
     * value: true-在轨 false-测试
     */
    changeSwitch() {
      this.isInOrbit = !this.isInOrbit
      if (this.isInOrbit) {
        this.tabNamesMaps = {
          数据查询: ['参数查询'],
          数据统计: ['xxxx', 'yyyy'],
        }
      } else {
        this.tabNamesMaps = {
          数据查询: [
            '参数查询',
            '指令查询',
            '帧查询',
            '包查询',
            '参数关联查询',
            '指令关联查询',
          ],
          数据统计: ['xxxx', 'yyyy'],
        }
      }
    },
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
    }),
    checkStyle() {
      return {
        '--page-header-height': this.pageHeight + 'px',
      }
    },
    containerHeight() {
      let SearchBarHeight =
        document.getElementById('data-query-SearchBar')?.clientHeight || 0

      let ToolBarHeight = document.getElementById('data-query-ToolBar')?.clientHeight || 0

      let mainHeight = document.querySelector('.el-main')?.clientHeight || 0
      return mainHeight - ToolBarHeight - SearchBarHeight - this.pageHeight - 50
    },
    componentProps() {
      let currentSelectProps = {}
      switch (this.comName) {
        case 'ParamTable':
          currentSelectProps = {
            height: this.containerHeight,
          }
          break
        case 'B':
          currentSelectProps = {}
          break
      }
      return {
        currentSelectProps,
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.toggle-btn {
  display: flex;
  align-items: center;
  color: #409eff;
  &:hover {
    color: #0080ff;
  }
  cursor: pointer;
  .icon {
    margin-right: 6px;
  }
}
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
</style>
