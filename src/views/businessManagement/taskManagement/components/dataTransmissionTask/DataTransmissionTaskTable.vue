<template>
  <div class="main-container">
    <u-table
      class="task-table"
      ref="taskTable"
      :border="false"
      :data="table.data"
      :height="getTableHeight"
      fit
      beautifyTable
      show-body-overflow="tooltip"
      size="small"
      stripe>
      <u-table-column align="center" label="序号" type="index" width="55"/>
      <u-table-column align="center" label="任务代号" min-width="110" prop="code"/>
      <u-table-column align="center" label="所属卫星" min-width="105" prop="satellite.cnName"/>
      <u-table-column align="center" label="任务圈号" min-width="60">
        <template slot-scope="{row}">
          <span v-if="!row.periodNum" v-text="'-'" style="color: grey"/>
          {{ row.periodNum }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="地面站" min-width="100">
        <template slot-scope="{row}">
          <el-tag size="small">{{ row.station ? row.station.name : '未设置' }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="计划开始时间" min-width="130" prop="scheduledStartTime"/>
      <u-table-column align="center" label="计划结束时间" min-width="130" prop="scheduledEndTime"/>
      <u-table-column align="center" label="计划时长(秒)" min-width="70" prop="scheduledDuration"/>
      <u-table-column align="center" label="计划上注圈次" min-width="130">
        <template slot-scope="{row}">
          <el-link v-if="row.telemetryPlan" type="primary" v-text="row.telemetryPlan.code"/>
          <span v-else v-text="'未设定'"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="正确率" min-width="65" prop="datFileQuality ">
        <template slot-scope="{row}">
          {{ row.datFileQualityDetail ? getDatFileQualityDetail(row.datFileQualityDetail) : '暂无' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="接收率" min-width="65">
        <template slot-scope="{row}">
          {{ getAcceptanceRate(row) }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="指令上注状态" min-width="95">
        <template slot-scope="{row}">
          <span v-if="row.instructionSendFlag===enums.instructionSendFlag.NOT_SEND.value" style="color: darkred">
           {{ enums.instructionSendFlag.getLabelByValue(row.instructionSendFlag) }}
          </span>
          <span v-if="row.instructionSendFlag===enums.instructionSendFlag.SEND_SUCCESS.value" style="color: green">
           {{ enums.instructionSendFlag.getLabelByValue(row.instructionSendFlag) }}
          </span>
          <span v-if="row.instructionSendFlag===enums.instructionSendFlag.SEND_ERROR.value" style="color: red">
           {{ enums.instructionSendFlag.getLabelByValue(row.instructionSendFlag) }}
          </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="数传解析状态" min-width="105">
        <template slot-scope="{row}">
          <span v-if="row.datFileParseFlag===enums.datFileParseFlag.NOT_HANDLE.value" style="color: darkred">
             {{ enums.datFileParseFlag.getLabelByValue(row.datFileParseFlag) }}
          </span>
          <span v-if="row.datFileParseFlag===enums.datFileParseFlag.HANDLING.value" style="color:dodgerblue">
             {{ enums.datFileParseFlag.getLabelByValue(row.datFileParseFlag) }}
          </span>
          <span v-if="row.datFileParseFlag===enums.datFileParseFlag.HANDLING_SUCCESS.value" style="color: green">
             {{ enums.datFileParseFlag.getLabelByValue(row.datFileParseFlag) }}
          </span>
          <span v-if="row.datFileParseFlag===enums.datFileParseFlag.HANDLING_ERROR.value" style="color: red">
            {{ enums.datFileParseFlag.getLabelByValue(row.datFileParseFlag) }}
          </span>
        </template>
      </u-table-column>
      <u-table-column align="center" label="指令模板" min-width="120">
        <template slot-scope="{row}">
          {{ row.instructionTemplateName || '无' }}
        </template>
      </u-table-column>
      <u-table-column align="center" label="描述" min-width="210" prop="description"/>

      <u-table-column
        v-if="auth('manage',$route,satellite)"
        align="center"
        label="任务详情"
        min-width="80">
        <template slot-scope="{row}">
          <el-link
            type="primary"
            @click="showDetailDialog(row)">
            查看详情
          </el-link>
        </template>
      </u-table-column>

      <u-table-column
        v-if="auth('manage',$route,satellite)"
        align="center"
        label="操作"
        min-width="90">
        <template slot-scope="scope">
          <el-button
            type="primary"
            @click="editDataTransmissionTask(scope.row)">
            管理
          </el-button>
        </template>
      </u-table-column>
    </u-table>

    <!-- Plan Pagination -->
    <div class="pagination-container">
      <el-pagination
        :current-page.sync="table.page.current"
        :page-size="table.page.size"
        :total="table.page.total"
        background
        layout="total,prev, pager, next,jumper"
        @current-change="getDataTransmissionTasksPaging(table.page.current)"/>
    </div>

    <detail-dialog ref="detailDialog"/>

    <task-edit-dialog/>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import enums from '../../enums/enums'
import arrayUtil from 'utils/arrayUtil'
import DetailDialog from './DetailDialog'
import TaskEditDialog from './TaskEditDialog'
import DataTransmissionTaskModel from 'api/sat-basic/DataTransmissionTaskModel'
import authMixin from '@/mixins/authMixin'
import heightMinix from 'utils/heightMinix'
import SatelliteModel from 'api/sat-basic/SatelliteModel'

export default {
  mixins: [authMixin, heightMinix],
  components: {
    DetailDialog,
    TaskEditDialog
  },
  props: {
    defaultPageHeight: {
      type: Number,
      default: () => {
        return 0
      }
    }
  },
  data () {
    return {
      enums: enums,
      table: {
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        }
      },
      satelliteIdSecondMaps: null,
    }
  },
  created () {
    this.getSatelliteValue()
  },
  async mounted () {
    await this.getDataTransmissionTasksPaging(1)
    this.$EventBus.$on('refreshDataTransmissionTaskTable', () => {
      this.getDataTransmissionTasksPaging(this.table.page.current)
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('refreshDataTransmissionTaskTable')
  },
  methods: {
    async getSatelliteValue () {
      const promise = await SatelliteModel.getSatelliteValue('FIX_TRANS_DATA_TIME_LIST')
      if (promise?.data?.status) {
        this.satelliteIdSecondMaps = JSON.parse(promise.data.info)
      }
    },
    async getDataTransmissionTasksPaging (current) {
      this.table.page.current = current
      const satelliteId = this.satellite.id
      let timeRange = this.condition.timeRange
      let datFileParseFlag = this.condition.datFileParseFlag
      let promise = await DataTransmissionTaskModel.listPaging({
        dataTransmissionTask: {
          datFileParseFlag,
          satelliteId: satelliteId,
          scheduledStartTime: arrayUtil.isNotEmpty(timeRange) ? timeRange[0] : null,
          scheduledEndTime: arrayUtil.isNotEmpty(timeRange) ? timeRange[1] : null
        },
        page: {
          size: this.table.page.size,
          current: current
        }
      })
      let pageInfo = promise.data.info
      this.table.page.total = pageInfo.total
      this.$set(this.table, 'data', pageInfo.records)
    },
    editDataTransmissionTask (task) {
      this.$EventBus.$emit('showDataTransmissionTaskEditDialog', task)
    },
    getDatFileQualityDetail (datFileQualityDetail) {
      const {
        totalCount,
        rightCount
      } = JSON.parse(datFileQualityDetail)
      return `${(rightCount / totalCount).toFixed(2) * 100}%`
    },
    showDetailDialog (task) {
      // 获取校正秒值
      let second = 0
      if (this.satelliteIdSecondMaps) {
        second = this.satelliteIdSecondMaps[this.satellite.id]
        second = second ? second : 0
      }
      this.$refs.detailDialog.showDialog(task, second)
    },
  },
  computed: {
    ...mapState({
      satellite: state => state.commonState.satellite,
      condition: state => state.taskManagement.condition
    }),
    getTableHeight () {
      // let routerViewHeight = document.getElementsByClassName('el-main')[0].offsetHeight
      // return routerViewHeight * 0.86 - 40

      let routerViewContainer = this.innerHeight
      return routerViewContainer - this.defaultPageHeight
    },
    /**
     * 计算接受率（实际文件大小/预计文件大小）
     */
    getAcceptanceRate () {
      return (task) => {
        let satelliteId = this.satellite.id
        let second = 0
        if (this.satelliteIdSecondMaps) {
          second = this.satelliteIdSecondMaps[satelliteId]
          second = second ? second : 0
        }
        if (task.datFileSize && task.scheduledDuration && task.codeRate) {
          let scheduledFileSize = (task.scheduledDuration - second) * task.codeRate * 0.125
          let fileRate = task.datFileSize / 1024 / 1024 / scheduledFileSize
          let fileRateCorrect = fileRate > 1 ? 1 : fileRate
          return `${(fileRateCorrect * 100).toFixed(2)}%`
        }
        return '暂无'
      }
    }
  },
  watch: {
    condition: {
      handler (newVal, oldVal) {
        this.getDataTransmissionTasksPaging(1)
      },
      deep: true
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  display: flex;
  flex-direction: column;
  align-items: center;

  ::v-deep .task-table {
    .cell {
      padding: 0 !important;
    }
  }

  .pagination-container {
    padding-top: 10px;
  }
}
</style>
