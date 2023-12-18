<template>
  <div class="component-statistics">
    <Search />

    <Table />

    <CurveInfo />
  </div>
</template>

<script>
import Search from './components/Search'
import Table from './components/Table'
import CurveInfo from './components/CurveInfo'
export default {
  components: {
    Search,
    Table,
    CurveInfo,
  },
}
</script>

<style lang="scss" scoped>
.component-statistics {
  position: relative;
  height: 100%;
}
</style>
