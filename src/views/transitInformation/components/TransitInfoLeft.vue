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
      <vxe-grid v-bind="gridOptions">
        <template #seq_header>
          <div class="vxe-seq">
            <img :src="titlePrefixUrl" alt="" />
            <span>序号</span>
          </div>
        </template>
        <template #satName="{ row }">
          <span v-if="row.id === 10003" class="current-transit-left">[</span>
          {{ row.name }}
          <span v-if="row.id === 10003" class="current-transit-right">]</span>
        </template>
        <template #progress="{ row }">
          <el-progress
            :text-inside="true"
            :stroke-width="8"
            :percentage="row.duration"
            :color="getColor(row.id)"
            :class="getClass(row.id)"
          ></el-progress>
        </template>
        <template #detail="{ row }">
          <svg class="icon detail-icon" fill="currentColor" aria-hidden="true">
            <use xlink:href="#icondaochu1024-14" @click="getDetail(row)" />
          </svg>
        </template>
      </vxe-grid>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      titlePrefixUrl: require('images/bigScreen/title-prefix.png'),
      value: '',
      options: [
        {
          value: '1',
          label: '任务类型1',
        },
        {
          value: '2',
          label: '任务类型2',
        },
      ],
      gridOptions: {
        class: 'mytable-scrollbar',
        resizable: true,
        showOverflow: true,
        border: 'outer',
        align: 'center',
        round: true,
        maxHeight: '100%',
        showHeaderOverflow: true,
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
            className: 'white-front',
            slots: {
              default: 'satName',
            },
          },
          { field: 'timeStart', title: '计划开始时间' },
          { field: 'timeEnd', title: '计划结束时间' },
          { field: 'station', title: '地面站' },
          { field: 'duration', title: '距离过境' },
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
            slots: {
              default: 'detail',
            },
          },
        ],
        data: Array.from({ length: 20 }).map((_, index) => {
          return {
            id: 10001 + index,
            name: '海南02星',
            timeStart: '2022-10-03 09:08:09',
            timeEnd: '2022-10-03 09:08:09',
            station: '驭星-精河',
            duration: index > 2 ? 0 : Math.floor(30 + Math.random() * 50),
          }
        }),
      },
      statusColorMap: {
        normal: '#18fef0',
        warning: 'ffc300',
        error: '#ffffff',
      },
    }
  },
  async created() {},
  methods: {
    getColor(id) {
      if (id === 10003) {
        return this.statusColorMap.error
      } else {
        return this.statusColorMap.normal
      }
    },
    getClass(id) {
      if (id > 10003) {
        return 'no-transit'
      }
    },
    getDetail(row) {
      console.log(row)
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
    /deep/.el-select {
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
  .no-transit {
    /deep/.el-progress-bar__innerText {
      font-size: 12px;
      transform: scale(0.75);
      transform-origin: 0 -88%;
      color: #fff;
      font-style: italic;
      font-family: '站酷高端黑';
    }
  }
  /deep/.el-progress-bar__innerText {
    font-size: 12px;
    transform: scale(0.75);
    transform-origin: 0 -88%;
    color: #000;
    font-style: italic;
    font-family: '站酷高端黑';
  }
  /deep/.el-progress-bar__outer {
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
      color: #18fefe;
      font-size: 24px;
      font-family: serif;
      line-height: 24px;
      position: relative;
      margin-right: 6px;
      top: 3px;
    }
    .current-transit-right {
      margin-left: 6px;
    }
  }
  /*滚动条整体部分*/
  /deep/.mytable-scrollbar ::-webkit-scrollbar {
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

  /deep/.vxe-header--gutter {
    display: none;
  }
  /deep/.vxe-table--header-wrapper {
    color: #fff;
    font-size: 18px;
    font-family: '黑体';
    font-weight: 'normal' !important;
    background-color: transparent !important;
  }
  /deep/.vxe-table--body-wrapper {
    background-color: transparent !important;
    .white-front {
      color: #fff !important;
    }
  }
  /deep/.vxe-table--border-line {
    border-color: #4d4e4e;
    border-radius: 12px !important;
  }
  /deep/.vxe-table--header-border-line {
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
  /deep/.vxe-table--render-default {
    color: #a1a1a1;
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
