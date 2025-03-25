<template>
  <div class="transit-information-table">
    <TitleBox iconUrl="transit3" titleCn="测控圈次信息" titleEn="Ground Station" />
    <vxe-grid
      ref="vxeGridRef"
      v-bind="gridOptions"
      :row-class-name="getRowClassName"
      @cell-click="cellClickEvent"
      :height="height"
      :scrollY="{ enabled: true, gt: 20 }"
    >
      <template #satName="{ row }">
        {{ row.satellite.cnName }}
      </template>
      <template #satNameFilter="{ $panel, column }">
        <template v-for="(option, index) in column.filters">
          <input
            class="my-input"
            type="type"
            :key="index"
            v-model="option.data"
            @input="$panel.changeOption($event, !!option.data, option)"
            @keyup.enter="$panel.confirmFilter()"
            placeholder="按回车确认筛选"
          />
        </template>
      </template>
      <template #progress="{ row }">
        <div class="progress">
          <el-progress
            :key="row.id"
            :text-inside="true"
            :stroke-width="9"
            :percentage="getPercentage(row)"
            :class="getClass(row)"
          ></el-progress>
          <span class="transit-time">{{ getTimeDesc(row) }}</span>
        </div>
      </template>
    </vxe-grid>
  </div>
</template>

<script>
import $ from 'jquery'
import TelemetryPlanModel from 'api/sat-basic/TelemetryPlanModel'
import moment from 'moment'
import TitleBox from '../TitleBox.vue'

export default {
  components: { TitleBox },
  props: {
    height: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      gridOptions: {
        class: 'table-control',
        showOverflow: true,
        border: 'none',
        align: 'center',
        showHeaderOverflow: true,
        rowConfig: {
          useKey: true,
        },
        columns: [
          {
            type: 'seq',
            title: '序号 ',
            width: 100,
          },
          {
            field: 'name',
            title: '卫星',
            className: 'sat-name',
            slots: {
              default: 'satName',
              filter: 'satNameFilter',
            },
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              return row.satellite.cnName.includes(option.data)
            },
          },
          {
            field: 'scheduledStartTime',
            title: '计划开始时间',
            className: 'row-transiting',
          },
          { field: 'scheduledEndTime', title: '计划结束时间' },
          { field: 'stationInfo', title: '地面站' },
          // {
          //   field: 'duration',
          //   title: '距离过境',
          //   slots: {
          //     default: 'duration',
          //   },
          // },
          {
            field: 'progress',
            title: '距离过境',
            minWidth: 180,
            slots: {
              default: 'progress',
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
    this.autoScrollToRow()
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
          return 'row-overtime-transit'
        }
        if (!row.actualEndTime && row.actualStartTime) {
          return 'row-transiting'
        } else if (!row.actualEndTime && !row.actualStartTime) {
          return 'row-no-transit'
        }
      }
    },
  },
  methods: {
    async getTelemetryPlanTotal() {
      while (!this.isExit) {
        const promise = await TelemetryPlanModel.getTelemetryPlanTotal(true)
        if (promise?.data?.status) {
          const planList = promise.data.info.planList || []
          let alternativeRow = null
          planList.forEach((e) => {
            if (!alternativeRow && e.betweenMinutes > 0 && !e.actualEndTime) {
              alternativeRow = e
            }
            if (this.selectedRow) {
              /* 如果已经选择卫星, 刷新selectedRow最新数据 */
              if (e.id === this.selectedRow.id) {
                this.selectedRow = e
              }
            } else {
              /* 初始化时，selectedRow为空，默认选中正在过境的卫星，如果没有就选择即将过境的卫星 */
              if (alternativeRow) {
                this.selectedRow = alternativeRow
                this.$EventBus.$emit('setSelectedSatellite', this.selectedRow)
              }
            }
          })
          /* 如果循环结束，没有找到e.id === this.selectedRow.id，则使用替补或最后一个子元素代替 */
          if (!this.selectedRow) {
            if (alternativeRow) {
              this.selectedRow = alternativeRow
            } else if (planList.length > 0) {
              this.selectedRow = planList[planList.length - 1]
            }
          }
          this.$EventBus.$emit('setSelectedSatellite', this.selectedRow)
          this.gridOptions.data = planList
        }
        await this.$threadUtil.sleep(1000 * 3)
      }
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
    getDetail(row) {
      this.$refs.detailsDialog.showDialog(row)
    },
    /**
     *  自动聚焦到正在过境（或未过境）上方2行
     */
    async scrollToRow() {
      /* 获取表格行高 */
      const rowHeight = $('tr')[0]?.offsetHeight
      if (!rowHeight) {
        await this.$threadUtil.sleep(300)
        await this.scrollToRow()
        return
      }
      const findIndex = this.gridOptions.data?.findIndex(
        (row) => row.id === this.selectedRow?.id
      )
      const scrollHeight = Math.max(rowHeight * (findIndex - 2), 0)
      this.$refs.vxeGridRef?.scrollTo(0, scrollHeight)
    },
    async autoScrollToRow() {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.isAutoFocus) {
          await this.scrollToRow()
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
        }, 5000)
      })
    },
    /**
     * 获取行样式, 设置正在过境的行
     */
    getRowClassName({ row }) {
      if (row.id === this.selectedRow?.id) {
        return 'active-row'
      }
    },
    cellClickEvent({ row }) {
      this.selectedRow = row
      this.$EventBus.$emit('setSelectedSatellite', row)
    },
  },
}
</script>

<style lang="scss" scoped>
.transit-information-table {
  flex: 1;
  margin-right: 16px;
  :deep(.title-box) {
    height: 37px;
    padding-top: 0;
    .title-box-content {
      margin-left: 0;
      .svg-icon {
        width: 24px !important;
        height: 24px !important;
        padding: 0px;
        border-radius: 0;
        background: none;
      }
      .title-cn {
        left: 24px;
        top: -7px;
      }
      .title-en {
        left: 24px;
        top: 14px;
      }
    }
  }
  /* 进度条 */
  .progress {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    :deep(.el-progress) {
      flex: 1;
      margin-right: 12px;
    }
    .transit-time {
      width: 120px;
    }
    :deep(.el-progress-bar__inner) {
      line-height: 8px;
      background: linear-gradient(270deg, #ffffff 0%, rgba(255, 255, 255, 0) 146.61%);
    }
    :deep(.el-progress-bar__innerText) {
      position: relative;
      font-size: 12px;
      transform: scale(0.83);
      font-weight: 700;
      font-family: 'Open Sans';
      color: #111 !important;
      vertical-align: unset;
    }
    :deep(.el-progress-bar__outer) {
      background-color: #4c4c4c !important;
    }
  }
  // table
  :deep(.vxe-table--header-wrapper) {
    background-color: transparent !important;
    .vxe-header--row {
      color: #fff;
      font-size: 14px;
      font-weight: 400 !important;
      font-family: 'Microsoft YaHei';
    }
    .vxe-table--header-border-line {
      display: block;
      border-color: #5d5d5d;
    }
  }
  :deep(.vxe-table--render-wrapper) {
    background-color: transparent !important;
    .vxe-table--main-wrapper {
      background-color: transparent !important;
    }
  }

  :deep(.vxe-table--body-wrapper) {
    background-color: transparent;
    .vxe-table--body {
      background-color: transparent;
      .vxe-body--row {
        font-size: 12px;
        color: #fff;
        font-family: 'Microsoft YaHei';
        background-color: transparent;
        cursor: pointer;
      }
      .active-row {
        position: relative;
        &::after {
          content: '';
          position: absolute;
          left: 2px;
          top: 2px;
          width: calc(100% - 4px);
          height: calc(100% - 4px);
          border: 1px solid #969899;
          z-index: 1;
        }
      }
    }
  }
  :deep(.vxe-table--border-line) {
    border-color: #5d5d5d;
  }
  :deep(.vxe-table--render-default) {
    color: #a1a1a1;
  }
  :deep(.vxe-table--filter-wrapper) {
    background: #333;
    .my-input {
      color: #fff;
      border: none;
      background: #222;
    }
    .vxe-table--filter-footer {
      border: none;
      button {
        color: #fff;
      }
    }
  }
}
</style>

<style lang="scss">
.table-control {
  .vxe-table--body-wrapper {
    scrollbar-width: 0 !important;
    &::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  }
}
</style>
