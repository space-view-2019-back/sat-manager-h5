<template>
  <div class="user-list">
    <vxe-table
      border
      show-header-overflow
      show-overflow
      align="center"
      :row-config="{isHover: true}"
      :data="tableData">
      <vxe-column type="seq" title="序号" width="60"></vxe-column>
      <vxe-column field="name" title="类型"></vxe-column>
      <vxe-column field="sex" title="申请时间"></vxe-column>
      <vxe-column field="age" title="申请说明"></vxe-column>
      <vxe-column field="address" title="申请详情">
        <template #default="{ row }">
          <el-button type="text" @click="showDetails(row)">修改</el-button>
        </template>
      </vxe-column>
      <vxe-column field="address" title="审批结果"></vxe-column>
      <vxe-column field="address" title="审批时间"></vxe-column>
      <vxe-column field="address" title="当前状态"></vxe-column>
    </vxe-table>
  </div>
</template>

<script>

export default {
  data() {
    return {
      tableData: [
        { id: 10001, name: 'Test1', role: 'Develop', sex: 'Man', age: 28, address: 'test abc' },
        { id: 10002, name: 'Test2', role: 'Test', sex: 'Women', age: 22, address: 'Guangzhou' },
        { id: 10003, name: 'Test3', role: 'PM', sex: 'Man', age: 32, address: 'Shanghai' },
        { id: 10004, name: 'Test4', role: 'Designer', sex: 'Women', age: 24, address: 'Shanghai' }
      ]
    };
  },
  methods: {
    showDetails(row) {
      console.log(row);
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
</style>
