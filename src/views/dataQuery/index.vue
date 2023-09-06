<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <FunctionPageHeader
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
      @onNameChange="onNameChange"
      :tabNamesMaps="tabNamesMaps"
    >
      <template #header-title-right v-if="isShowHeaderAndAside">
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

    <!-- <ResultTable class="telemetry-frame-table" :selected="selected" :style="checkStyle" /> -->
    <component
      class="telemetry-frame-table"
      :is="compName"
      :selected="selected"
      :style="checkStyle"
      :height="height"
    ></component>

    <!-- 数据导出 -->
    <DataExportDialog :selected="selected" />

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
import { mapState } from 'vuex'
import FunctionPageHeader from 'components/FunctionPageHeader'
import SearchBar from './components/SearchBar'
import ParamQueryTable from './components/ParamQueryTable'
import ParamQueryExport from './components/ParamQueryExport'
import DataExportDialog from './components/DataExportDialog'
import ParamTable from './components/ParamTable'
import PackageTable from './components/PackageTable'
import FrameTable from './components/FrameTable'
import InstructionTable from './components/InstructionTable'
import ParamAssociationTable from './components/ParamAssociationTable'
import { nameComponentMaps } from './config/nameComponentMaps'

import OrderRelevanceTable from './components/OrderRelevanceTable'
import ToolBar from './components/ToolBar'
import store from 'store/store'

export default {
  components: {
    FunctionPageHeader,
    SearchBar,
    ParamQueryTable,
    ParamQueryExport,
    ParamTable,
    PackageTable,
    FrameTable,
    InstructionTable,
    ParamAssociationTable,
    DataExportDialog,
    ParamTable,
    ToolBar,
    OrderRelevanceTable,
  },
  data() {
    return {
      pageHeight: 0,
      selected: {},
      compName: '',
      isInOrbit: true,
      comName: '',
      tabNamesMaps: {
        数据查询: [
          '参数查询',
          '指令查询',
          '帧查询',
          '包查询',
          '参数关联查询',
          '指令关联查询',
        ],
        // 数据统计: [
        //   '模拟量统计',
        //   '数字量统计',
        //   '指令统计',
        //   '指令覆盖',
        //   '分系统发送比',
        //   '加电时间',
        // ],
      },
      curveGroupingVisible: false,
      height: 0,
    }
  },
  mounted() {
    this.containerHeight()
    if (!this.isShowHeaderAndAside) {
      this.isInOrbit = false
    }
  },
  methods: {
    containerHeight() {
      let SearchBarHeight =
        document.getElementById('data-query-SearchBar')?.clientHeight || 0
      let ToolBarHeight = document.getElementById('data-query-ToolBar')?.clientHeight || 0
      let mainHeight = document.querySelector('.el-main')?.clientHeight || 0
      const height = mainHeight - ToolBarHeight - SearchBarHeight - this.pageHeight - 50
      if (height < 0 || !SearchBarHeight || !ToolBarHeight) {
        setTimeout(() => {
          this.containerHeight()
        }, 50)
      }
      this.height = height
    },
    tableComponentName(name) {
      this.comName = name
      console.log(this.comName, 'this.comName')
    },
    onNameChange(value) {
      this.selected = value
      this.$set(this.selected, 'isInOrbit', this.isInOrbit)

      // 测试组件
      if (!this.isInOrbit) {
        this.compName = nameComponentMaps[value.name].tableComponentName
      } else {
        // 在轨组件
        this.compName = nameComponentMaps[value.name].tableComponentName
      }
    },
    onPageHeaderHeightChange(height) {
      this.pageHeight = height
      console.log(height)
      this.containerHeight()
    },
    /**
     * value: true-在轨 false-测试
     */
    changeSwitch() {
      this.isInOrbit = !this.isInOrbit
      this.$set(this.selected, 'isInOrbit', this.isInOrbit)
    },
  },
  computed: {
    ...mapState({
      displayType: (state) => state.dataQuery.displayType,
      isShowHeaderAndAside: (state) => state.commonState.isShowHeaderAndAside,
    }),
    checkStyle() {
      return {
        '--page-header-height': this.pageHeight + 'px',
      }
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
