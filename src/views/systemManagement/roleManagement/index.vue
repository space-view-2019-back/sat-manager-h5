<template>
  <div>
    <!-- 角色列表 -->
    <RoleTable/>
    <!-- 修改角色 -->
    <RoleModifyDialog/>
    <!-- 添加角色 -->
    <CornerButton :icons="['/png/save.png']" :click-event-names="['showCreateDialog']"/>
  </div>
</template>

<script>
import CornerButton from 'components/CornerButton'
import RoleModifyDialog from './components/RoleModifyDialog'
import RoleTable from './components/RoleTable'

export default {
  components: {
    RoleModifyDialog,
    CornerButton,
    RoleTable
  },
  methods: {
    showCreateDialog () {
      this.$EventBus.$emit('showCreateDialog', 'create', {})
    }
  }
}
</script>