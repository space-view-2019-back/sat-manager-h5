<template>
  <div>
    <Search />
    <Table />
    <UploadFile />
  </div>
</template>

<script>
import Search from './components/Search.vue'
import Table from './components/Table.vue'
import UploadFile from './components/UploadFile.vue'
export default {
  components: {
    Search,
    Table,
    UploadFile,
  },
}
</script>

<style></style>
