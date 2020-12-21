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
            <el-select v-model="search.satelliteId" placeholder="请选择卫星型号" clearable style="width: 150px;">
              <el-option v-for="item in option.satellites" :label="item.title" :value="item.value"
                         :key="item.value" :disabled="item.disabled"/>
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="站点名称">
            <el-input v-model="search.station" placeholder="请输入站点名称" style="width: 135px;"/>
          </el-form-item>
          <!-- 时间类型 -->
          <el-form-item label="开始时间">
            <el-date-picker v-model="search.timeRange" type="datetimerange"
                            :picker-options="search.timePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="transmission-task__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button type="primary">查询</el-button>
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
      <u-table-column align="center" label="数传模式" prop="mode" min-width="80"/>
      <u-table-column align="center" label="目标名称" min-width="110">
        <template slot-scope="{ row }">
          <span>{{ row.targetStation.name }}</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="速传速率" prop="transmissionRate" min-width="80"/>
      <u-table-column align="center" label="上注圈次" width="110">
        <template slot-scope="{ row }">
          <span>{{ row.scheduledPlan.code }}</span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="上注时间" prop="uploadTime" min-width="100">
        <template slot-scope="{ row }">
          <div v-if="row.uploadTime" v-html="row.uploadTime.slice(0,10)+'<br/>'+row.uploadTime.slice(11)"/>
          <div v-else style="color: gray">未上注</div>
        </template>
      </u-table-column>
      <u-table-column align="center" label="接收情况" min-width="90">
        <template slot-scope="{ row }">
          <el-tag v-if="row.isReceiveSuccess==null">未接收</el-tag>
          <el-tag v-else-if="row.isReceiveSuccess" type="success">成功</el-tag>
          <el-tag v-else type="danger">失败</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="成像任务" min-width="90">
        <template slot-scope="{ row }">
          <el-tag v-if="row.isContainImagingTask" type="success">包含</el-tag>
          <el-tag v-else type="danger">不包含</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="任务详情" min-width="80">
        <template slot-scope="{ row }">
          <el-button type="text" @click="toggleRowExpand(row)">
            {{ row.isRowExpand ? '收起详情' : '查看详情' }}
          </el-button>
        </template>
      </u-table-column>
      <u-table-column align="center" label="备注" prop="description" width="180">
        <template slot-scope="{ row }">
          <div style="color: brown">{{ row.description }}</div>
        </template>
      </u-table-column>
      <u-table-column type="expand" width="1">
        <template slot-scope="{ row }">
          <TaskDetailBlock :row="row"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="管理" min-width="100">
        <template>
          <el-button type="primary">管理</el-button>
        </template>
      </u-table-column>
    </u-table>
    <!-- Expired Plan Pagination -->
    <div class="transmission-task__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="table.page.size" :total="table.page.total"
                     :current-page.sync="table.page.current"
                     @current-change="getDataTransmissionTask"/>
    </div>
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import DataTransmissionTaskModel from 'api/DataTransmissionTaskModel'
import TaskDetailBlock from './components/TaskDetailBlock'

export default {
  components: { TaskDetailBlock },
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
      search: {
        satelliteId: null,
        timeRange: null,
        station: '',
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
      option: {
        satellites: [] // 卫星型号options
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
.transmission-task {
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
