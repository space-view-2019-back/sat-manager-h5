<template>
  <div class="cost-table">
    <vxe-table
      :align="allAlign"
      :data="tableData"
      :height="height"
      stripe
      :merge-cells="mergeCells"
    >
      <vxe-column type="seq" width="80" align="center" title="序号"></vxe-column>
      <vxe-column field="name" title="类型"></vxe-column>
      <vxe-column field="sex" title="分系统"></vxe-column>
      <vxe-column field="age" title="部件统称"></vxe-column>
      <vxe-column field="age" title="部件型号"></vxe-column>
      <vxe-column field="age" title="厂家名称"></vxe-column>
      <vxe-column field="age" title="所属设备"></vxe-column>
      <vxe-column field="age" title="卫星星座">
        <template #default="{ row }">
          <div class="item" v-for="(item, index) in row.test" :key="index">
            <div class="tile">{{ item.name }}</div>
            <div class="info">
              <span v-for="(info, info_index) in item.info" :key="info_index">
                {{ info.name }}
              </span>
            </div>
          </div>
        </template>
      </vxe-column>
      <vxe-column field="age" title="操作">
        <template #default="{ row }">
          <div>
            <el-button type="text" @click="showCurveInfo">111</el-button>
          </div>
        </template>
      </vxe-column>
    </vxe-table>

    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page.sync="current"
      :page-size="100"
      layout="total, prev, pager, next"
      :total="1000"
    ></el-pagination>
  </div>
</template>

<script>
export default {
  data() {
    return {
      height: 60,
      current: 1,
      allAlign: null,
      mergeCells: [
        { row: 1, col: 1, rowspan: 3, colspan: 3 },
        { row: 5, col: 0, rowspan: 2, colspan: 2 },
      ],
      tableData: [
        {
          id: 10001,
          name: 'Test1',
          nickname: 'T1',
          role: 'Develop',
          sex: 'Man',
          age: 28,
          address: 'test abc',
        },
        {
          id: 10002,
          name: 'Test2',
          nickname: 'T2',
          role: 'Test',
          sex: 'Women',
          age: 22,
          address: 'Guangzhou',
        },
        {
          id: 10003,
          name: 'Test3',
          nickname: 'T3',
          role: 'PM',
          sex: 'Man',
          age: 32,
          address: 'Shanghai',
        },
        {
          id: 10004,
          name: 'Test4',
          nickname: 'T4',
          role: 'Designer',
          sex: 'Women',
          age: 23,
          address: 'test abc',
        },
        {
          id: 10005,
          name: 'Test5',
          nickname: 'T5',
          role: 'Develop',
          sex: 'Women',
          age: 30,
          address: 'Shanghai',
        },
        {
          id: 10006,
          name: 'Test6',
          nickname: 'T6',
          role: 'Designer',
          sex: 'Women',
          age: 21,
          address: 'test abc',
        },
        {
          id: 10007,
          name: 'Test7',
          nickname: 'T7',
          role: 'Test',
          sex: 'Man',
          age: 29,
          address: 'test abc',
        },
        {
          id: 10008,
          name: 'Test8',
          nickname: 'T8',
          role: 'Develop',
          sex: 'Man',
          age: 35,
          address: 'test abc',
        },
      ],
    }
  },
  methods: {
    handleSizeChange(val) {
      console.log(`每页 ${val} 条`)
    },
    handleCurrentChange(val) {
      console.log(`当前页: ${val}`)
    },
    edit(data) {
      this.$EventBus.$emit('editCost', data)
    },
    showCurveInfo(data) {
      this.$EventBus.$emit('showCurveInfo', data)
    },
    getHeight() {
      const height = document.querySelector('.component-statistics')?.clientHeight
      const searchHeight = document.querySelector(
        '.component-statistics .search'
      )?.clientHeight

      if (!height && !searchHeight) {
        setTimeout(() => {
          this.getHeight()
        }, 20)
      }
      this.height = height - searchHeight - 30
    },
  },
  mounted() {
    this.getHeight()
  },
}
</script>

<style lang="scss" scoped>
.cost-table {
  background-color: #fff;

  .el-pagination {
    text-align: center;
  }
}
</style>
