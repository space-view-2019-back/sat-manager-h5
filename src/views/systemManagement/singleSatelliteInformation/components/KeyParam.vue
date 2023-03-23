<template>
  <div class="key-param__container">
    <title-box :imgUrl="titleUrl" title="关键参数" class="title-box__container">
      <el-select class="param-select" v-model="paramValue">
        <el-option
          v-for="item in paramOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </title-box>
    <div style="height: 30vh">
      <vxe-grid class="grid-table" v-bind="gridOptions" :row-class-name="getRowClassName">
        <template #name="{ row }">
          <div class="param-name">
            <svg class="icon" fill="currentColor" aria-hidden="true">
              <use xlink:href="#iconcanshu" />
            </svg>
            <span>{{ row.name }}</span>
          </div>
        </template>
      </vxe-grid>
    </div>
  </div>
</template>

<script>
import TitleBox from 'components/TitleBox.vue'

export default {
  components: {
    TitleBox,
  },
  data() {
    return {
      titleUrl: require('images/bigScreen/title.png'),
      paramValue: '全部',
      paramOptions: [
        {
          label: '全部',
          value: '全部',
        },
      ],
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
          { field: 'name', title: '参数名称', slots: { default: 'name' } },
          { field: 'hours', title: '工程时', width: 70, showOverflow: true },
          { field: 'time', title: '星时', showOverflow: true },
        ],

        data: Array.from({ length: 12 }).map((_, index) => {
          return {
            id: 10001 + index,
            name: '上注指令接收计数',
            hours: -20.2 + index,
            time: '2022-05-22 10:00:01',
          }
        }),
      },
    }
  },
  methods: {
    /**
     * 获取行样式, 设置正在过境的行
     */
    getRowClassName({ row }) {
      if (row.id % 3 === 1) {
        return 'active-row'
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.key-param__container {
  .title-box__container {
    position: relative;
    ::v-deep .param-select {
      position: absolute;
      right: 0;
      width: 80px;
      .el-input__inner {
        background-color: transparent;
        border: none;
        color: #fff;
        font-family: '黑体';
        font-weight: 700;
        font-size: 16px;
        padding-right: 0;
        letter-spacing: 1px;
      }
    }
  }
  .grid-table {
    margin-top: 10px;
    width: 409px;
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
  .icon {
    color: #999 !important;
    font-size: 12px !important;
  }
  ::v-deep .active-row {
    position: relative;
    color: #fff;
    &::after {
      content: '';
      position: absolute;
      width: 98%;
      height: 86%;
      top: 7%;
      left: 1%;
      border: 1px solid #18fefe;
    }
    .icon {
      color: #18fefe !important;
    }
  }
  .param-name {
    display: flex;
    align-items: center;
  }
}
</style>
