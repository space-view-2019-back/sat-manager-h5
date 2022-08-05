<template>
  <div class="editionPublish">
    <!-- 筛选 -->
    <SearchBar/>

    <!-- 表格 -->
    <EditionTable/>

  </div>
</template>

<script>
import SearchBar from './components/searchBar.vue'
import EditionTable from './components/editionTable.vue'

export default {
  components: {
    SearchBar,
    EditionTable
  }
}
</script>

<style lang="scss" scoped>
.editionPublish {
  height: 100%;
  overflow-y: auto;
}
</style>
