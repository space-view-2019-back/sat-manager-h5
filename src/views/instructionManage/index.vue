<template>
<!--  指令模板管理-->
  <div class="instruction-manage-container">
    <pageHeader></pageHeader>
  </div>
</template>

<script>
import pageHeader from './components/PageHeader'
export default {
  name: 'index',
  components: {
    pageHeader
  }
}
</script>

<style lang="scss" scoped>
  .instruction-manage-container {
    background-color: #FFFFFF;
  }
</style>
