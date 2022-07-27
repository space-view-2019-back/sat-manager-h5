<template>
  <div class="role-list">
    <vxe-table
      show-overflow
      ref="roleListTableRef"
      stripe
      align="center"
      height="100%"
      :data="tableData"
      :row-config="{ isHover: true, height: 80 }"
      :sort-config="{ trigger: 'cell' }"
    >
      <vxe-column type="seq" width="160"></vxe-column>
      <vxe-column field="name" title="角色名称" width="200"></vxe-column>
      <vxe-column
        field="description"
        title="角色描述"
        min-width="300"
      ></vxe-column>
      <vxe-column title="管理" width="220">
        <template #default="{ row }">
          <el-button type="primary" @click="showModifyDialog('modify', row)">编辑</el-button>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="delRole(row.id)"
            style="margin-left: 6px"
          >
            <el-button slot="reference" type="danger">删除</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import RoleModel from 'api/sat-basic/RoleModel'

export default {
  data() {
    return {
      tableData: [],
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getAllRoleInfos()
    })
    this.$EventBus.$on('updateRoleTable', () => {
      this.getAllRoleInfos()
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('updateRoleTable')
  },
  methods: {
    /* 获取所有的角色信息 */
    async getAllRoleInfos() {
      let {
        data: {
          info: { records },
        },
      } = await RoleModel.getRoleListByPage()
      this.tableData = records
    },
    /* 显示角色编辑框 */
    showModifyDialog(mode, roleInfo) {
      this.$EventBus.$emit('showModifyDialog', mode, roleInfo)
    },
    /* 删除角色 */
    async delRole(id) {
      const promise = await RoleModel.removeRoleById(id)
      if(promise.data.status) {
        this.$message.success('角色删除成功')
        this.getAllRoleInfos()
      }
    }
  },
}
</script>
<style lang="scss" scoped>
.role-list {
  height: calc(100vh - 62px);
}
</style>
