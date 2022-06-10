<template>
  <div>
    <!-- <UserTable class="user-management__user-table"/> -->
    <UserTableTest/>
    <!-- 修改角色 -->
    <UserModifyDialog/>
    <!-- 添加角色 -->
    <CornerButton :icons="['/png/save.png']" :click-event-names="['showCreateDialog']"/>
  </div>
</template>

<script>
import UserTable from './components/UserTable'
import CornerButton from 'components/CornerButton'
import UserModifyDialog from './components/UserModifyDialog'
import UserTableTest from './components/UserTableTest'

export default {
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  components: {
    UserTable,
    UserModifyDialog,
    CornerButton,
    UserTableTest
  },
  data () {
    return {}
  },
  methods: {
    showCreateDialog () {
      this.$EventBus.$emit('showCreateDialog', 'create', {})
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.user-management {
  &__user-table {
    width: 100%;
    height: 100%;
    padding: 0.5% 0.5% 0.5% 0.5%;
  }
}
</style>
