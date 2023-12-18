<template>
  <div v-if="show" class="ruleInterpretation">
    <div class="header">
      <div class="left">
        <img src="@/assets/images/icon/back.svg" width="20px" @click="back" />
        判读规则
      </div>

      <div class="right">
        <el-input
          placeholder="请选择日期"
          suffix-icon="el-icon-search"
          v-model="input1"
          size="small"
        ></el-input>
      </div>
    </div>
    <div class="content">
      <vxe-table
        border
        align="center"
        :expand-config="{
          visibleMethod: expandVisibleMethod,
          iconOpen: ' ',
          iconClose: ' ',
        }"
        :data="tableData"
        ref="xTable"
      >
        <vxe-column title="序号" type="seq" width="60">
          <template #default="{ row }">
            <i
              class="el-icon-arrow-right"
              style="cursor: pointer"
              @click="showExpand(row)"
            ></i>
          </template>
        </vxe-column>
        <vxe-column type="expand" title="Name">
          <template #default="{ row, rowIndex }">
            <span>{{ row.name }}</span>
          </template>
          <template #content="{ row, rowIndex }">
            <div class="expand-wrapper-table">
              <vxe-table align="center" :data="tableData2" @cell-click="cellClick">
                <vxe-column type="seq" width="60"></vxe-column>
                <vxe-column field="name" title="Name"></vxe-column>
                <vxe-column field="sex" title="Sex"></vxe-column>
                <vxe-column field="age" title="Age"></vxe-column>
              </vxe-table>
            </div>
          </template>
        </vxe-column>
        <vxe-column field="sex" title="Sex"></vxe-column>
        <vxe-column field="age" title="Age"></vxe-column>
      </vxe-table>
    </div>

    <el-drawer
      :visible.sync="drawer"
      :direction="direction"
      :before-close="handleClose"
      :show-close="false"
      :modal="false"
      size="50%"
    >
      <template #title>
        <div class="drawer-herder">
          <img
            src="@/assets/images/icon/back.svg"
            class="drawer-img"
            @click="drawer = false"
          />
          参数规则配置
        </div>
      </template>
      <span>我来啦!</span>
    </el-drawer>
  </div>
</template>

<script>
export default {
  data() {
    return {
      show: false,
      direction: 'rtl',
      input1: '',
      drawer: false,
      tableData2: [
        {
          id: 10001,
          name: 'Test1',
          role: 'Develop',
          sex: 'Man',
          age: 28,
          address: 'test abc',
        },
        {
          id: 10002,
          name: 'Test2',
          role: 'Test',
          sex: 'Women',
          age: 22,
          address: 'Guangzhou',
        },
        {
          id: 10003,
          name: 'Test3',
          role: 'PM',
          sex: 'Man',
          age: 32,
          address: 'Shanghai',
        },
        {
          id: 10004,
          name: 'Test4',
          role: 'Designer',
          sex: 'Women',
          age: 24,
          address: 'Shanghai',
        },
      ],
      tableData: [
        {
          id: 10001,
          name: 'Test1',
          role: 'Develop',
          sex: '0',
          age: 28,
          address: 'test abc',
        },
        {
          id: 10002,
          name: 'Test2',
          role: 'Test',
          sex: '1',
          age: 22,
          address: 'Guangzhou',
        },
        { id: 10003, name: 'Test3', role: 'PM', sex: '0', age: 32, address: 'Shanghai' },
        {
          id: 10004,
          name: 'Test4',
          role: 'Designer',
          sex: '1',
          age: 23,
          address: 'test abc',
        },
        {
          id: 10005,
          name: 'Test5',
          role: 'Develop',
          sex: '1',
          age: 30,
          address: 'Shanghai',
        },
        {
          id: 10006,
          name: 'Test6',
          role: 'Designer',
          sex: '1',
          age: 21,
          address: 'test abc',
        },
      ],
    }
  },
  methods: {
    handleClose(done) {
      done()
    },
    cellClick({ row }) {
      console.log(row, 'row')
      this.drawer = true
    },
    async showExpand(row) {
      await this.$refs.xTable.toggleRowExpand(row)
    },
    back() {
      this.show = false
    },
    handleClose(done) {
      done()
    },
    expandVisibleMethod({ row }) {
      if (row.sex === '1') {
        return false
      }
      return true
    },
  },
  mounted() {
    console.log(1111)
    this.$EventBus.$on('showRuleInterpretation', (data) => {
      console.log(data, 'data')
      this.show = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showRuleInterpretation')
  },
}
</script>

<style lang="scss" scoped>
.ruleInterpretation {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  background-color: #fff;
  z-index: 999;

  .header {
    padding: 10px 20px;
    display: flex;
    align-content: center;
    justify-content: space-between;
    .left {
      display: flex;
      align-content: center;
      line-height: 30px;
    }
    img {
      margin-right: 10px;
      cursor: pointer;
    }
  }

  :deep(.vxe-table--expanded) {
    display: none;
  }
  :deep(.vxe-table--expand-label) {
    margin-left: 0;
    padding-left: 0;
  }
  :deep(.expand-wrapper-table) {
    .vxe-table {
      .vxe-table--header-wrapper {
        display: none;
      }
      .vxe-body--column {
        background: none !important;
        background-color: #f5f7fa !important;
        border-bottom: 1px solid #edeff3;
      }
    }
  }

  :deep(.el-drawer__wrapper) {
    // position: absolute;
    // top: 0;
    // right: 0;

    .drawer-herder {
      padding-bottom: 10px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid #edeff3;
    }
  }
  :deep(.drawer-img) {
    width: 20px;
    flex: none;
    cursor: pointer;
    margin-right: 10px;
  }
}
</style>
