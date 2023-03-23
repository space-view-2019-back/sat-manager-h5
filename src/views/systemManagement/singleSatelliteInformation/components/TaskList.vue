<template>
  <div class="task-list__container">
    <title-box :imgUrl="titleUrl" title="任务列表" />
    <task-list-dashboard />
    <div class="vxe-table">
      <vxe-grid class="grid-table" v-bind="gridOptions"></vxe-grid>
    </div>
  </div>
</template>

<script>
import TitleBox from 'components/TitleBox.vue'
import TaskListDashboard from './TaskListDashboard.vue'

export default {
  components: {
    TitleBox,
    TaskListDashboard,
  },
  data() {
    return {
      titleUrl: require('images/bigScreen/title.png'),
      gridOptions: {
        border: 'outer',
        resizable: true,
        showOverflow: true,
        height: 'auto',
        align: 'left',
        rowConfig: {
          height: 38,
        },
        columns: [
          { field: 'code', title: '卫星代号', width: 80 },
          { field: 'station', title: '地面站', width: 90 },
          { field: 'startTime', title: '开始时间' },
          { field: 'endTime', title: '开始时间' },
        ],

        data: Array.from({ length: 12 }).map((_, index) => {
          return {
            id: 10001 + index,
            code: 'XMU-1',
            station: '精河站',
            startTime: '05-09 10:00:01',
            endTime: '05-22 10:00:01',
          }
        }),
      },
    }
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.task-list__container {
  .vxe-table {
    height: calc(70vh - 450px);
    .grid-table {
      margin-top: 10px;
      width: 409px;
    }
  }

  /*滚动条整体部分*/
  .grid-table ::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  /*滚动条里面的小方块，能向上向下移动*/
  .grid-table ::-webkit-scrollbar-thumb {
    border-radius: 5px 0 0 5px;
    background-color: #6cc3c5;
    &:hover {
      background: #8bf1f3;
    }
  }
  /*边角，即两个滚动条的交汇处*/
  .grid-table ::-webkit-scrollbar-corner {
    display: none;
  }
  ::v-deep .vxe-header--gutter {
    display: none;
  }
  ::v-deep .vxe-table--header-wrapper {
    color: #bababa;
    background-color: rgba($color: #fff, $alpha: 0.1) !important;
    margin-bottom: 4px;
    .vxe-header--column {
      height: 32px;
      padding: 0 !important;
    }
  }
  ::v-deep .vxe-table--header-border-line {
    display: none;
  }
  ::v-deep .vxe-table--body-wrapper {
    background-color: transparent !important;
    .white-front {
      color: #fff !important;
    }
  }
  ::v-deep .vxe-table--border-line {
    border: none;
  }
  ::v-deep .vxe-table--render-default {
    color: #999;
  }
}
</style>
