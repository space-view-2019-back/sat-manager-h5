<template>
  <div>
    <UserTable class="user-management" />
    <!-- 修改用户 -->
    <UserModifyDialog />
    <!-- 权限审批 -->
    <ApprovalDialog />
  </div>
</template>

<script>
import UserModifyDialog from './components/UserModifyDialog'
import ApprovalDialog from './components/ApprovalDialog'
import UserTable from './components/UserTable'

export default {
  components: {
    UserModifyDialog,
    ApprovalDialog,
    UserTable,
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.user-management {
  width: 100%;
  height: 100%;
}
</style>
