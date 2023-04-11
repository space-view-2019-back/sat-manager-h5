<template>
  <div class="transit-info-left">
    <div class="select-header">
      <div class="title">卫星测控圈次过境信息</div>
      <el-select
        v-model="value"
        popper-class="transit-options-class"
        size="small"
        placeholder="任务类型："
        clearable
      >
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </div>
    <div class="tabel-vxe">
      <vxe-grid ref="vxeGridRef" v-bind="gridOptions" :row-class-name="getRowClassName">
        <template #seq_header>
          <div class="vxe-seq">
            <img :src="titlePrefixUrl" alt="" />
            <span>序号</span>
          </div>
        </template>
        <template #satName="{ row }">
          <!-- <span v-if="getTransiting(row)" class="current-transit-left">[</span> -->
          <span v-if="row.isSelected" class="current-transit-left">[</span>
          <span
            :class="getClass(row)"
            style="cursor: pointer"
            @click="setRowSelected(row)"
          >
            {{ row.satellite.cnName }}
          </span>
          <span v-if="row.isSelected" class="current-transit-right">]</span>
          <!-- <span v-if="getTransiting(row)" class="current-transit-right">]</span> -->
        </template>
        <template #duration="{ row }">{{ getTimeDesc(row) }}</template>
        <template #progress="{ row }">
          <el-progress
            :key="row.id"
            :text-inside="true"
            :stroke-width="9"
            :percentage="getPercentage(row)"
            :class="getClass(row)"
            :color="getColor(row)"
          ></el-progress>
        </template>
        <template #detail="{ row }">
          <el-button type="text" @click="getDetail(row)">
            <svg class="icon detail-icon" fill="currentColor" aria-hidden="true">
              <use xlink:href="#icondaochu1024-14" />
            </svg>
          </el-button>
        </template>
      </vxe-grid>
    </div>
    <details-dialog ref="detailsDialog" />
  </div>
</template>

<script>
import $ from 'jquery'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import moment from 'moment'
import DetailsDialog from './DetailsDialog.vue'

export default {
  components: { DetailsDialog },
  data() {
    return {
      titlePrefixUrl: require('images/bigScreen/title-prefix.png'),
      value: '1',
      options: [
        {
          value: '1',
          label: '测控任务',
        },
      ],
      gridOptions: {
        class: 'mytable-scrollbar',
        resizable: true,
        showOverflow: true,
        border: 'outer',
        align: 'center',
        round: true,
        height: '100%',
        showHeaderOverflow: true,
        rowConfig: {
          useKey: true,
        },
        columns: [
          {
            type: 'seq',
            title: '序号 ',
            width: 100,
            slots: { header: 'seq_header' },
            className: 'white-front',
          },
          {
            field: 'name',
            title: '卫星',
            width: 110,
            className: 'white-front sat-name',
            slots: {
              default: 'satName',
            },
          },
          {
            field: 'scheduledStartTime',
            title: '计划开始时间',
            className: 'transiting',
          },
          { field: 'scheduledEndTime', title: '计划结束时间' },
          { field: 'stationInfo', title: '地面站' },
          {
            field: 'duration',
            title: '距离过境',
            slots: {
              default: 'duration',
            },
          },
          {
            field: 'progress',
            title: '进度条',
            slots: {
              default: 'progress',
            },
          },
          {
            field: 'detail',
            title: '圈次详情',
            width: 100,
            slots: {
              default: 'detail',
            },
          },
        ],
        data: [],
      },
      isAutoFocus: true, // 是否自动聚焦
      autoFocusTimeoutId: null, // 自动启用聚焦功能的定时器
      isExit: false,
      selectedRow: null, // 选中的卫星所在行
    }
  },
  async created() {
    /* 获取圈次信息统计 */
    this.getTelemetryPlanTotal()
  },
  mounted() {
    this.scrollToRow()
    this.smartSuspendAutoFocus()
  },
  beforeDestroy() {
    this.isExit = true
  },
  computed: {
    /**
     * 获取已过境/未过境时间
     */
    getTimeDesc() {
      return (row) => {
        if (row.betweenMinutes < 0) {
          return `超时未过境`
        }

        if (row.actualEndTime) {
          return `已过境${row.betweenMinutes}分钟`
        } else if (row.actualStartTime) {
          return '正在过境'
        } else {
          return `距离过境${row.betweenMinutes}分钟`
        }
      }
    },
    /**
     * 是否正在过境
     */
    getTransiting() {
      return (row) => {
        if (row.betweenMinutes < 0) {
          return true
        }
        if (row.betweenMinutes > 0 && !row.actualEndTime && row.actualStartTime) {
          return true
        }
      }
    },
    getClass() {
      return (row) => {
        if (row.betweenMinutes < 0) {
          return 'overtime-transit'
        }
        if (!row.actualEndTime && row.actualStartTime) {
          return 'transiting'
        } else if (!row.actualEndTime && !row.actualStartTime) {
          return 'no-transit'
        }
      }
    },
  },
  methods: {
    async getTelemetryPlanTotal() {
      while (!this.isExit) {
        const promise = await TelemetryPlanModel.getTelemetryPlanTotal(true)
        if (promise?.data?.status) {
          this.gridOptions.data = promise.data.info.planList
          this.gridOptions.data?.forEach((e) => {
            if (!this.selectedRow) {
              /* 初始化时，默认选中正在过境的卫星，如果没有就选择即将过境的卫星 */
              if (e.betweenMinutes > 0 && !e.actualEndTime) {
                this.selectedRow = e
                e.isSelected = true
                this.$EventBus.$emit('setSelectedSatellite', e)
              }
            } else {
              /* 如果已经选择卫星 */
              if (e.id === this.selectedRow.id) {
                e.isSelected = true
              } else {
                e.isSelected = false
              }
            }
          })
        }
        await this.$threadUtil.sleep(1000 * 3)
      }
    },
    /**
     * 设置当前被选中的行
     */
    setRowSelected(row) {
      this.selectedRow = row
      this.$EventBus.$emit('setSelectedSatellite', row)
      this.gridOptions.data.forEach((e) => {
        if (e.id === row.id) {
          e.isSelected = true
        } else {
          e.isSelected = false
        }
      })
      this.$refs.vxeGridRef.reloadData(this.gridOptions.data)
    },
    /**
     * 获取百分比
     */
    getPercentage(row) {
      if (row.betweenMinutes < 0) {
        return 0
      }
      if (row.actualEndTime) {
        return 100
      } else if (row.actualStartTime) {
        const actualStartTimeStamp = moment(row.actualStartTime)
        const actualTimeDiff = moment().diff(actualStartTimeStamp, 'seconds')
        const scheduledStartTimeStamp = moment(row.scheduledStartTime)
        const scheduledEndTimeStamp = moment(row.scheduledEndTime)
        const scheduleTimeDiff = scheduledEndTimeStamp.diff(
          scheduledStartTimeStamp,
          'seconds'
        )
        const percentage = Math.floor((actualTimeDiff / scheduleTimeDiff) * 100)
        if (percentage > 100) {
          return 100
        } else if (percentage > 0) {
          return percentage
        } else {
          return 0
        }
      } else {
        return 0
      }
    },
    getColor(row) {
      if (row.actualEndTime) {
        return '#18fef0'
      } else {
        return '#ffffff'
      }
    },
    getDetail(row) {
      this.$refs.detailsDialog.showDialog(row)
    },
    /**
     *  自动聚焦到正在过境（或未过境）上方2行
     */
    async scrollToRow() {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.isAutoFocus) {
          /* 获取表格行高 */
          const rowHeight = $('tr')[0]?.offsetHeight
          if (!rowHeight) {
            await this.$threadUtil.sleep(300)
            continue
          }
          const findIndex = this.gridOptions.data?.findIndex((row) => {
            if (row.betweenMinutes < 0) {
              return false
            }
            if (!row.actualEndTime) {
              return true
            }
          })
          this.$refs.vxeGridRef?.scrollTo(0, rowHeight * (findIndex - 2))
        }
        await this.$threadUtil.sleep(1000 * 10)
      }
    },
    /**
     * 鼠标滚动发送进度栏时自动暂停
     */
    smartSuspendAutoFocus() {
      $('.vxe-grid')[0].addEventListener('wheel', () => {
        this.isAutoFocus = false
        if (this.autoFocusTimeoutId) {
          /* 暂停自动聚焦 */
          clearInterval(this.autoFocusTimeoutId)
          this.autoFocusTimeoutId = null
        }
        /* 开始自动聚焦启用计时器 */
        this.autoFocusTimeoutId = setTimeout(() => {
          /* 启用自动聚焦 */
          this.isAutoFocus = true
        }, 3000)
      })
    },
    /**
     * 获取行样式, 设置正在过境的行
     */
    getRowClassName({ row }) {
      if (row.betweenMinutes > 0 && !row.actualEndTime && row.actualStartTime) {
        return 'transiting-row'
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.transit-info-left {
  padding-right: 18px;
  .select-header {
    display: flex;
    align-items: center;
    .title {
      font-size: 42px;
      line-height: 58px;
      color: #fff;
    }
    ::v-deep .el-select {
      margin-left: 40px;
      .el-input__inner {
        color: #fff;
        background-color: #000;
        border-color: #383838;
        &::placeholder {
          color: #fff;
        }
        &:hover {
          border-color: #18fef0;
        }
        &:focus {
          border-color: #18fef0;
        }
      }
      .el-input.is-focus .el-input__inner {
        border-color: #18fef0;
      }
    }
  }
  /* 进度条 */
  .no-transit,
  .overtime-transit {
    ::v-deep .el-progress-bar__innerText {
      font-size: 12px;
      transform: scale(0.75);
      transform-origin: 0 -88%;
      color: #fff;
      font-style: italic;
      font-family: '站酷高端黑';
    }
  }
  ::v-deep .el-progress-bar__innerText {
    font-size: 12px;
    transform: scale(0.75);
    transform-origin: 0 -88%;
    color: #000;
    font-style: italic;
    font-family: '站酷高端黑';
  }
  ::v-deep .el-progress-bar__outer {
    background-color: #34373c;
  }

  .tabel-vxe {
    height: calc(100vh - 162px);

    .vxe-seq {
      display: flex;
      align-items: center;
      justify-content: center;
      img {
        width: 20px;
        height: 20px;
      }
      span {
        margin-left: 10px;
      }
    }
    .current-transit-left,
    .current-transit-right {
      position: absolute;
      color: #18fefe;
      font-size: 24px;
      font-family: serif;
      line-height: 24px;
    }
    .current-transit-left {
      top: 10px;
      left: -2px;
    }
    .current-transit-right {
      top: 10px;
      right: -2px;
    }
    ::v-deep .transiting-row {
      height: 40px;
      background-color: rgba($color: #fff, $alpha: 0.1) !important;
    }
  }
  /*滚动条整体部分*/
  ::v-deep .mytable-scrollbar ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  /*滚动条里面的小方块，能向上向下移动*/
  .mytable-scrollbar ::-webkit-scrollbar-thumb {
    border-radius: 5px 0 0 5px;
    background-color: #6cc3c5;
    &:hover {
      background: #8bf1f3;
    }
  }
  /*边角，即两个滚动条的交汇处*/
  .mytable-scrollbar ::-webkit-scrollbar-corner {
    display: none;
  }

  ::v-deep .vxe-header--gutter {
    display: none;
  }
  ::v-deep .vxe-table--header-wrapper {
    color: #fff;
    font-size: 18px;
    font-family: '黑体';
    font-weight: 'normal' !important;
    background-color: transparent !important;
  }
  ::v-deep .vxe-table--body-wrapper {
    background-color: transparent !important;
    .white-front {
      color: #fff !important;
    }
  }
  ::v-deep .vxe-table--border-line {
    border-color: #4d4e4e;
    border-radius: 12px !important;
  }
  ::v-deep .vxe-table--header-border-line {
    position: relative;
    transform: translateX(10px);
    width: calc(100% - 20px) !important;
    border-color: #4d4e4e !important;
    &::before {
      content: '';
      width: 34px;
      height: 3px;
      background-color: #fff;
      position: absolute;
      bottom: -1px;
      left: 0;
    }
    &::after {
      content: '';
      width: 12px;
      height: 3px;
      background-color: #18fefe;
      position: absolute;
      bottom: 0;
      right: 0;
    }
  }
  ::v-deep .vxe-table--render-default {
    color: #a1a1a1;
  }
  .el-button--text {
    color: #c4c4c4;
  }
  .detail-icon {
    width: 30px;
    height: 30px;
    cursor: pointer;
    &:hover {
      color: #18fef0;
    }
  }
}
</style>
