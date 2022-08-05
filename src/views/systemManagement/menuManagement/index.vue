<template>
  <div>
    <!-- 菜单列表 -->
    <MenuTable class="menu-management"/>
    <!-- 修改菜单 -->
    <MenuModifyDialog/>
    <!-- 添加菜单 -->
    <CornerButton :icons="['/png/save.png']" :click-event-names="['showCreateDialog']"/>
  </div>
</template>

<script>
import CornerButton from 'components/CornerButton'
import MenuModifyDialog from './components/MenuModifyDialog'
import MenuTable from './components/MenuTable'

export default {
  components: {
    MenuModifyDialog,
    CornerButton,
    MenuTable
  },
  methods: {
    showCreateDialog () {
      this.$EventBus.$emit('showCreateDialog', 'create', {})
    }
  }
}
</script>
<style rel="stylesheet/scss" lang="scss" scoped>
.menu-management {
  width: 100%;
  height: 100%;
}
</style>
