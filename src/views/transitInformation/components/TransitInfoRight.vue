<template>
  <div class="transit-info-right">
    <!-- 状态表格 -->
    <vxe-grid ref="vxeGridRef" v-bind="gridOptions" @filter-visible="filterVisible">
      <template #seq_header>
        <div class="vxe-seq">
          <img :src="titlePrefixUrl" alt="" />
          <span>序号</span>
        </div>
      </template>
      <template #type="{ row }">
        {{ (typeOptions.find((e) => e.id === row.type) || {}).name }}
      </template>
      <template #isReceive="{ row }">
        <div class="active-status" :class="{ close: !row.isReceive }" />
      </template>
      <template #isConnect="{ row }">
        <div class="active-status" :class="{ close: !row.isConnect }" />
      </template>
      <template #isDisable="{ row }">
        <div class="active-status" :class="{ close: row.isDisable }" />
      </template>
    </vxe-grid>
    <div class="instruction-queue-container">
      <!-- 实时遥测帧柱状图 -->
      <div class="chart">
        <div class="chart-status">
          <div class="locking-icon" :class="{ 'is-lock': isLock }"></div>
          <span>上行锁定</span>
        </div>
        <RealTimeFrame class="real-time-frame" :currentPlan="currentPlan" />
      </div>
      <div class="instruction-queue-title">
        <img :src="titlePrefixUrl" alt="" />
        <span>指令队列进度</span>
        <div class="bottom-left-line"></div>
        <div class="bottom-right-line"></div>
      </div>
      <div class="instruction-queue">
        <instruction-queue :currentPlan="currentPlan" />
      </div>
    </div>
  </div>
</template>

<script>
import RealTimeFrame from './RealTimeFrame.vue'
import InstructionQueue from './InstructionQueue.vue'
import TcpServerModel from 'api/sat-information/TcpServerModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'
import { uniqBy } from 'lodash'

export default {
  components: { RealTimeFrame, InstructionQueue },
  data() {
    return {
      titlePrefixUrl: require('images/bigScreen/title-prefix.png'),
      gridOptions: {
        class: 'mytable-scrollbar',
        resizable: true,
        showOverflow: true,
        border: 'outer',
        align: 'center',
        round: true,
        height: 206,
        showHeaderOverflow: true,
        rowConfig: { height: 30 },
        columns: [
          {
            type: 'seq',
            title: '序号 ',
            width: 90,
            slots: { header: 'seq_header' },
            className: 'white-front',
          },
          {
            field: 'tempSatellite.cnName',
            title: '卫星名称',
            className: 'white-front sat-name',
            filters: [],
          },
          { field: 'provider.name', title: '供应商', className: 'white-front' },
          {
            field: 'type',
            title: '使用类型',
            slots: { default: 'type' },
            className: 'white-front',
          },
          {
            field: 'isReceive',
            title: '传输状态',
            width: 80,
            slots: { default: 'isReceive' },
          },
          {
            field: 'isConnect',
            title: '连接状态',
            width: 80,
            slots: { default: 'isConnect' },
          },
          {
            field: 'isDisable',
            title: '屏蔽/放行',
            width: 85,
            slots: { default: 'isDisable' },
          },
        ],
        data: [],
      },
      /* 使用类型枚举 */
      typeOptions: [
        {
          id: 1,
          name: '遥测帧接收',
        },
        {
          id: 2,
          name: '指令发送',
        },
        {
          id: 3,
          name: '实时数传接收',
        },
      ],
      currentPlan: null,
      isExit: false, // 是否退出组件
      satFilters: [], // 卫星过滤条件
      isActiveSort: false, // 是否激活排序
      id: '',
      timer: null,
      isLock: false,
    }
  },
  mounted() {
    /* 获取授权卫星列表 */
    this.getListTcpServer()

    /* 上行状态 */
    window.clearInterval(this.timer)
    this.timer = setInterval(() => {
      this.getUpStatus(this.currentPlan?.satelliteId)
    }, 1000)

    /* 监听被选中的卫星 */
    this.$EventBus.$on('setSelectedSatellite', (currentPlan) => {
      /* 对表格进行排序，当前卫星在前，其余在后 */
      this.isActiveSort = true
      this.satFilters = []
      this.setTableSort(currentPlan.satelliteId)
      this.currentPlan = currentPlan
      window.clearInterval(this.timer)
      this.timer = setInterval(() => {
        this.getUpStatus(currentPlan.satelliteId)
      }, 1000)
    })
  },
  beforeDestroy() {
   window.clearInterval(this.timer)
    this.isExit = true
    this.$EventBus.$off('setSelectedSatellite')
  },
  methods: {
    /**
     * 获取上行锁定状态
     */
    async getUpStatus(satelliteId) {
      if (!satelliteId) return
      const res = await SatelliteModel.getUpStatus(satelliteId)
      if (res.data.status) {
        this.isLock = res.data.info
      }
    },
    /**
     * 获取授权卫星列表
     */
    async getListTcpServer() {
      let id = this.$fun.getSnowFlakeId()
      this.id = id
      while (!this.isExit && id === this.id) {
        const promise = await TcpServerModel.listTcpServer(undefined, false)
        if (promise?.data?.status) {
          this.gridOptions.data = promise.data.info
          this.gridOptions.columns[1].filters = []
          const filters = promise.data.info.map((e) => {
            return {
              label: e.tempSatellite.cnName,
              value: e.tempSatellite.cnName,
              checked: false,
            }
          })
          if (this.satFilters.length) {
            this.gridOptions.columns[1].filters = this.satFilters
          } else {
            this.gridOptions.columns[1].filters = uniqBy(filters, 'value')
          }
          this.$refs.vxeGridRef.reloadColumn(this.gridOptions.columns)
        }
        if (this.isActiveSort) {
          this.setTableSort(this.currentPlan?.satelliteId)
        }
        await this.$threadUtil.sleep(1000 * 1)
      }
    },
    /**
     * 对表格进行排序，当前卫星在前，其余在后
     */
    setTableSort(satelliteId) {
      if (!satelliteId) return
      let arrayIncludesSatellite = []
      let arrayExcludesSatellite = []
      this.gridOptions.data.forEach((e) => {
        if (e.tempSatellite.id === satelliteId) {
          arrayIncludesSatellite.push(e)
        } else {
          arrayExcludesSatellite.push(e)
        }
      })
      this.$refs.vxeGridRef.reloadData([
        ...arrayIncludesSatellite,
        ...arrayExcludesSatellite,
      ])
    },
    /**
     * 过滤面板
     */
    async filterVisible(e) {
      /* filter面板打开 */
      if (e.visible) {
        this.isExit = true
      } else {
        this.isExit = false
        /* 关闭时，判断 */
        const filterListValues = e?.filterList[0]?.values
        if (filterListValues && filterListValues.length) {
          /* 清除排序 */
          this.isActiveSort = false
          const filters = this.gridOptions.data.map((e) => {
            if (filterListValues.includes(e.tempSatellite.cnName)) {
              return {
                label: e.tempSatellite.cnName,
                value: e.tempSatellite.cnName,
                checked: true,
              }
            } else {
              return {
                label: e.tempSatellite.cnName,
                value: e.tempSatellite.cnName,
                checked: false,
              }
            }
          })
          this.satFilters = uniqBy(filters, 'value')
          await this.getListTcpServer()
        } else {
          this.isActiveSort = true
          this.satFilters = []
          await this.getListTcpServer()
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.transit-info-right {
  width: 100%;
  height: 100%;
  .vxe-grid {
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
    ::v-deep .vxe-header--gutter {
      display: none;
    }
    ::v-deep .vxe-table--header-wrapper {
      color: #fff;
      font-size: 14px;
      font-family: '微软雅黑';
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
    ::v-deep .is--filter-active .vxe-cell--filter .vxe-filter--btn {
      color: #18fefe !important;
    }
    ::v-deep .vxe-table--filter-wrapper {
      background-color: #000;
      color: #fff;
      .is--checked.vxe-checkbox,
      .is--checked.vxe-checkbox .vxe-checkbox--icon,
      .is--checked.vxe-custom--option,
      .is--checked.vxe-custom--option .vxe-checkbox--icon,
      .is--checked.vxe-export--panel-column-option,
      .is--checked.vxe-export--panel-column-option .vxe-checkbox--icon,
      .is--checked.vxe-table--filter-option,
      .is--checked.vxe-table--filter-option .vxe-checkbox--icon,
      .is--indeterminate.vxe-checkbox,
      .is--indeterminate.vxe-checkbox .vxe-checkbox--icon,
      .is--indeterminate.vxe-custom--option,
      .is--indeterminate.vxe-custom--option .vxe-checkbox--icon,
      .is--indeterminate.vxe-export--panel-column-option,
      .is--indeterminate.vxe-export--panel-column-option .vxe-checkbox--icon,
      .is--indeterminate.vxe-table--filter-option,
      .is--indeterminate.vxe-table--filter-option .vxe-checkbox--icon,
      .vxe-table--render-default .is--checked.vxe-cell--checkbox,
      .vxe-table--render-default .is--checked.vxe-cell--checkbox .vxe-checkbox--icon,
      .vxe-table--render-default .is--indeterminate.vxe-cell--checkbox,
      .vxe-table--render-default
        .is--indeterminate.vxe-cell--checkbox
        .vxe-checkbox--icon {
        color: #18fefe;
      }
      .vxe-table--filter-header,
      .vxe-table--filter-body {
        li {
          &:hover {
            .vxe-checkbox--icon {
              color: #18fefe;
            }
            background-color: #333;
          }
          &.is--checked {
            color: #18fefe;
          }
          .vxe-icon-checkbox-checked {
            color: #18fefe;
          }
          .vxe-checkbox--icon:hover {
            color: #18fefe;
          }
        }
      }
      .vxe-table--filter-footer {
        .is--disabled {
          // color: ;
        }
        button {
          color: #bfbfbf !important;
        }
      }
    }
    ::v-deep .vxe-table--filter-footer {
      button:hover {
        color: #18fefe;
      }
    }
    .active-status {
      margin: 0 auto;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background-color: #64da2a;
    }
    .close {
      background-color: #ff2727;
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
  }
  /*边角，即两个滚动条的交汇处*/
  .mytable-scrollbar ::-webkit-scrollbar-corner {
    display: none;
  }
  .transmission-status {
    height: 256px;
  }
  .instruction-queue-container {
    margin-top: 10px;
    padding: 0 10px 20px;
    height: calc(100% - 231px);
    border: 1px solid #4d4e4e;
    border-radius: 12px;
    color: #fff;
    .chart {
      position: relative;
      margin-top: 12px;
      height: 186px;
      // background-color: pink;
      .chart-status {
        position: absolute;
        top: 0;
        left: 10px;
        display: flex;
        align-items: center;
        .locking-icon {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: #ff2727;
        }
        .is-lock {
          background-color: #64da2a;
        }
        span {
          margin-left: 7px;
        }
      }
      .real-time-frame {
        height: 96%;
        width: 96%;
      }
    }
    .instruction-queue-title {
      position: relative;
      display: flex;
      align-items: center;
      height: 48px;
      border-bottom: 1px solid #4d4e4e;
      img {
        width: 20px;
        height: 20px;
      }
      span {
        color: #fff;
        font-size: 16px;
        margin-left: 8px;
      }
      .bottom-left-line {
        position: absolute;
        left: 0;
        bottom: -1px;
        width: 30px;
        height: 3px;
        background-color: #fff;
      }
      .bottom-right-line {
        position: absolute;
        right: 0;
        bottom: 0;
        width: 12px;
        height: 3px;
        background-color: #18fefe;
      }
    }
    .instruction-queue {
      margin-top: 20px;
      padding: 0px 20px;
      // background-color: pink;
      height: calc(100% - 260px);
      overflow: auto;
      &::-webkit-scrollbar {
        display: block !important;
        width: 5px;
        height: 5px;
      }
      &::-webkit-scrollbar-track {
        border-radius: 2px;
      }
      /* 纵向滚动条 */
      &::-webkit-scrollbar-thumb:vertical {
        border-radius: 5px 0 0 5px;
        background-color: #6cc3c5;
      }
      &::-webkit-scrollbar-thumb:hover {
        background: #8bf1f3;
      }
      &::-webkit-scrollbar-corner {
        background: #18fefe;
      }
      ::v-deep .active-node {
        .el-timeline-item__node {
          width: 16px !important;
          height: 16px !important;
          left: -3px;
          top: -8px;
          background: url('~@/assets/images/bigScreen/time-node-green.png') no-repeat 0;
          background-size: 100% 100%;
        }
      }
      ::v-deep .active-line {
        .el-timeline-item__tail {
          border: 1px solid #18fefe;
        }
      }
      ::v-deep .no-active-line {
        .el-timeline-item__tail {
          border: 1px dashed #fff;
        }
      }
    }
  }
}
</style>
