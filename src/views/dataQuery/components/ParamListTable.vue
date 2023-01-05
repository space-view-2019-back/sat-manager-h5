<template>
  <div :class="{ showTable: paramListVisible }" class="table">
    <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column label="颜色" width="120">
        <template slot-scope="scope">
          <input type="color" name="bgColor" @change="colorChange($event, scope.row)" />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="星座卫星" width="120"></el-table-column>
      <el-table-column prop="name" label="参数代号" width="120"></el-table-column>
      <el-table-column prop="name" label="参数名称" width="120"></el-table-column>
      <el-table-column prop="name" label="当前值" width="120"></el-table-column>
      <el-table-column prop="name" label="单位" width="120"></el-table-column>
      <el-table-column prop="name" label="参数分组">
        <template slot-scope="scope">
          <el-select
            v-model="scope.row.grouping"
            multiple
            placeholder="请选择"
            @change="setGrouping(scope.row)"
            collapse-tags
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  props: {
    paramListVisible: Boolean,
  },
  data() {
    return {
      tableData: [
        {
          date: '2016-05-03',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-02',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-04',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-01',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-08',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-06',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
        {
          date: '2016-05-07',
          name: '王小虎',
          address: '上海市普陀区金沙江路 1518 弄',
          grouping: [],
        },
      ],
      options: [
        {
          value: '选项1',
          label: '黄金糕',
        },
        {
          value: '选项2',
          label: '双皮奶',
        },
        {
          value: '选项3',
          label: '蚵仔煎',
        },
        {
          value: '选项4',
          label: '龙须面',
        },
        {
          value: '选项5',
          label: '北京烤鸭',
        },
      ],
      value1: [],
    }
  },
  methods: {
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    // 颜色选择
    colorChange(e, row) {
      const color = e.target.value
      console.log(color, row, '---------')
    },
    getGrouping() {},
    setGrouping() {},
  },
}
</script>

<style lang="scss" scoped>
.table {
  height: 0;
  transition: all 0.5s;
}
.showTable {
  height: 250px;
  transition: all 0.5s;
}
</style>
