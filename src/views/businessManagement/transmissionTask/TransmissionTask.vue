<template>
  <div>
    <el-collapse accordion value="searchForm" class="transmission-task__search-form-collapse"
                 @change="onSearchCollapseChange">
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="el-icon-search"></i>
        </template>
        <el-form :inline="true" class="transmission-task__search-form">
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="tempSearch.satelliteId" placeholder="请选择卫星型号" clearable style="width: 150px;">
              <el-option v-for="item in option.satellites" :label="item.title" :value="item.value"
                         :key="item.value" :disabled="item.disabled"/>
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="目标站点">
            <el-input v-model="tempSearch.targetStationName" placeholder="请输入站点名称" style="width: 135px;"/>
          </el-form-item>
          <!-- 时间类型 -->
          <el-form-item label="开始时间">
            <el-date-picker v-model="tempSearch.timeRange" type="datetimerange"
                            :picker-options="option.timePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="transmission-task__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button @click="searchByCondition" type="primary">查询</el-button>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- Plan Table  -->
    <u-table ref="plTable" :data="table.data" :height="table.height"
             v-loading.body="table.isLoading"
             element-loading-text="拼命加载中"
             element-loading-spinner="el-icon-loading"
             element-loading-background="rgba(255, 255, 255, 0.8)"
             :border="false" fit highlight-current-row
             class="transmission-task__table" beautifyTable>
      <u-table-column align="center" label="" width="30">
        <template slot-scope="{ row }">
          <i :class="[row.isRowExpand?'transmission-task__row-expanded':'transmission-task__row-not-expand','el-icon-arrow-right']"
             @click="toggleRowExpand(row)"></i>
        </template>
      </u-table-column>
      <u-table-column align="center" type="index" label="序号" width="60"/>
      <u-table-column align="center" label="任务名称" prop="code" min-width="130">
        <template slot-scope="{ row }">
          <div v-html="row.code.slice(0,11)+'<br/>'+row.code.slice(12)"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="所属卫星" min-width="80">
        <template slot-scope="{ row }">
          <span>{{ row.satellite.cnName }}</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="开始时间" prop="startTime" min-width="100">
        <template slot-scope="{ row }">
          <div v-html="row.startTime.slice(0,10)+'<br/>'+row.startTime.slice(11)"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="结束时间" prop="endTime" min-width="100">
        <template slot-scope="{ row }">
          <div v-html="row.endTime.slice(0,10)+'<br/>'+row.endTime.slice(11)"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="持续时间" prop="duration" min-width="80"/>
      <u-table-column align="center" label="数传模式" prop="modeDescription" min-width="80"/>
      <u-table-column align="center" label="目标名称" prop="targetStation.name" min-width="110"/>
      <u-table-column align="center" label="速传速率" prop="transmissionRate" min-width="80"/>
      <u-table-column align="center" label="上注圈次" prop="scheduledPlan.code" width="110"/>
      <u-table-column align="center" label="上注时间" prop="uploadTime" min-width="100">
        <template slot-scope="{ row }">
          <div v-if="row.uploadTime" v-html="row.uploadTime.slice(0,10)+'<br/>'+row.uploadTime.slice(11)"/>
          <div v-else style="color: gray">未上注</div>
        </template>
      </u-table-column>
      <u-table-column align="center" label="接收情况" min-width="90">
        <template slot-scope="{ row }">
          <el-tag v-if="row.receiveStatus===1">未接收</el-tag>
          <el-tag v-else-if="row.receiveStatus===2" type="success">已接收</el-tag>
          <el-tag v-else-if="row.receiveStatus===3" type="danger">接收失败</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="成像任务" min-width="90">
        <template slot-scope="{ row }">
          <el-tag v-if="row.isContainImagingTask" type="success">包含</el-tag>
          <el-tag v-else type="danger">不包含</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="接收图像数" min-width="90">
        <template slot-scope="{ row }">
          <p v-if="row.receivePictureNumber">{{ row.receivePictureNumber }}张</p>
          <p v-else style="color: grey">无</p>
        </template>
      </u-table-column>
      <u-table-column align="center" label="备注" prop="description" min-width="180">
        <template slot-scope="{ row }">
          <div style="color: brown">{{ row.description }}</div>
        </template>
      </u-table-column>
      <u-table-column type="expand" width="1">
        <template slot-scope="{ row }">
          <TaskDetailBlock :row="row"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="管理" min-width="100" v-if="permissions.includes(`${menu.id}:manage`)">
        <template slot-scope="{ row }">
          <el-button type="primary" @click="showManageDialog(row)">管理</el-button>
        </template>
      </u-table-column>
    </u-table>
    <!-- Plan Pagination -->
    <div class="transmission-task__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="table.page.size" :total="table.page.total"
                     :current-page.sync="table.page.current"
                     @current-change="getDataTransmissionTask"/>
    </div>

    <!-- Manage Dialog -->
    <TaskManageDialog ref="taskManageDialog" :visible.sync="manageDialog.visible" :data="manageDialog.data"/>
  </div>
</template>

<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'
import DataTransmissionTaskModel from 'api/DataTransmissionTaskModel'
import TaskDetailBlock from './components/TaskDetailBlock'
import TaskManageDialog from './components/TaskManageDialog'

export default {
  components: {
    TaskDetailBlock,
    TaskManageDialog
  },
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      table: {
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        },
        height: 760,
        isLoading: false
      },
      tempSearch: {
        satelliteId: null,
        timeRange: null,
        targetStationName: ''
      },
      search: {
        satelliteId: null,
        timeRange: null,
        targetStationName: ''
      },
      option: {
        satellites: [], // 卫星型号options
        timePickerOptions: {
          shortcuts: [
            this.$fun.generateShortcut('近3时', 'hour', -3),
            this.$fun.generateShortcut('近6时', 'hour', -6),
            this.$fun.generateShortcut('近12时', 'hour', -12),
            this.$fun.generateShortcut('近1天', 'day', -1),
            this.$fun.generateShortcut('近2天', 'day', -2),
            this.$fun.generateShortcut('近3天', 'day', -3),
            this.$fun.generateShortcut('近1周', 'day', -7)
          ]
        }
      },
      manageDialog: {
        visible: false,
        data: null
      }
    }
  },
  async created () {
    /* 获得el-select中options */
    await this.getSatelliteOptions()
    /* 获取数传任务数据 */
    await this.getDataTransmissionTask()
  },
  async mounted () {
    /* 计算表高度 */
    this.calcTableHeight()
  },
  methods: {
    async searchByCondition () {
      this.search = this.$objectUtil.deepClone(this.tempSearch)
      this.table.page.current = 1
      await this.getDataTransmissionTask()
    },
    async getDataTransmissionTask () {
      this.table.isLoading = true
      let promise = await DataTransmissionTaskModel.getDataTransmissionTasksPaging(this.search, this.table.page)
      let pageObj = promise.data.info
      pageObj.records.forEach(item => {
        item.isRowExpand = false
      })
      this.table.data = pageObj.records
      this.table.page.total = pageObj.total
      this.table.isLoading = false
    },
    toggleRowExpand (row) {
      /* 获取当前行expand状态 */
      let isRowExpand = row.isRowExpand
      let expandRows = this.table.data.filter(item => item.isRowExpand === true)
      /* 折叠所有行 */
      expandRows.forEach(item => {
        item.isRowExpand = false
        this.$refs.plTable.toggleRowExpansion(item, false)
      })
      /* 如果当前行是折叠的，则展开当前行 */
      if (!isRowExpand) {
        row.isRowExpand = !isRowExpand
        this.$refs.plTable.toggleRowExpansion(row, true)
      }
    },
    /**
     * 设置table高度
     */
    calcTableHeight () {
      this.$nextTick(() => {
        let clientHeight = document.body.clientHeight
        let searchFormHeight = document.getElementsByClassName('el-collapse')[0].offsetHeight
        const pageHeaderHeight = 50 // Header高度
        const paginationHeight = 32 // 分页栏高度
        const others = 53 // 余量
        this.table.height = (clientHeight - pageHeaderHeight - paginationHeight - searchFormHeight - others)
        /* table高度发生变化后 重新布局及重载数据 避免表格布局、数据显示错乱问题 */
        this.$refs.plTable.doLayout()
        this.$refs.plTable.reloadData([])
        this.$refs.plTable.reloadData(this.table.data)
      })
    },
    /**
     * 搜索条件Collapse toggle时回调
     */
    onSearchCollapseChange (activeName) {
      setTimeout(() => {
        this.calcTableHeight()
      }, 500)
    },
    async getSatelliteOptions () {
      this.option.satellites = []
      let promise = await SatelliteModel.getSatellites()
      let satellites = promise.data.info
      satellites.forEach(item => {
        let option = {
          title: item.cnName,
          value: item.id,
          disabled: !item.status
        }
        this.option.satellites.push(option)
      })
    },
    showManageDialog (row) {
      this.manageDialog.visible = true
      this.manageDialog.data = row
      this.$refs.taskManageDialog.getPlanLogsByPlanId(row.id)
    },
    closeManageDialog () {
      this.manageDialog.visible = false
      this.getDataTransmissionTask()
    }
  },
  computed: {
    getInstructionDetailHeight () {
      return document.body.clientHeight - 315
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$rowExpandArrowPadding: 7px;
$rowExpandAnimateDuration: 200ms;
$rowExpandAnimateFunction: ease;

.transmission-task {
  &__row-expanded {
    padding: $rowExpandArrowPadding;
    transform: rotate(90deg);
    transition: transform $rowExpandAnimateDuration;
    transition-timing-function: $rowExpandAnimateFunction;
  }

  &__row-not-expand {
    padding: $rowExpandArrowPadding;
    transform: rotate(0deg);
    transition: transform $rowExpandAnimateDuration;
    transition-timing-function: $rowExpandAnimateFunction;
  }

  /* 搜索表单 */
  &__search-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  &__pagination-container {
    display: flex;
    margin-top: 20px;
    justify-content: center;
  }

  &__table {
    .el-table__expand-icon {
      display: none;
    }

    .el-form-item {
      margin-bottom: 0
    }
  }
}
</style>
