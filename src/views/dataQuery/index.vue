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
    <SearchBar class="search-bar-container" :selected="selected" />

    <!-- table -->
    <!-- <ResultTable class="telemetry-frame-table" :selected="selected" :style="checkStyle" /> -->
    <component
      :is="compName"
      class="telemetry-frame-table"
      :selected="selected"
      :style="checkStyle"
    ></component>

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
  </div>
</template>

<script>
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
  },
  data() {
    return {
      pageHeight: 0,
      selected: {},
      compName: '',
      isInOrbit: true,
      tabNamesMaps: {
        数据查询: ['参数查询'],
        数据统计: ['xxxx', 'yyyy'],
      },
    }
  },
  methods: {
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
    checkStyle() {
      return {
        '--page-header-height': this.pageHeight + 'px',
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
</style>
