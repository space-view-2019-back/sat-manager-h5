<template>
  <div>
    <UserTable class="user-management" />
    <!-- 修改用户 -->
    <UserModifyDialog />
  </div>
</template>

<script>
import UserModifyDialog from './components/UserModifyDialog'
import UserTable from './components/UserTable'

export default {
  components: {
    UserModifyDialog,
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
