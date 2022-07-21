<template>
  <div class="condition-setting">
    <Branch :data="data" @delCondition="delCondition" class="condition-setting-box"/>
    <div class="logic-btns">
      <el-button icon="el-icon-plus" size="mini" @click="addCondition(data.id, 'and')">且 (AND)</el-button>
      <el-button icon="el-icon-plus" size="mini"  @click="addCondition(data.id, 'or')">或 (OR)</el-button>
    </div>
  </div>
</template>

<script>
import treeData from './condition.json';
import Branch from './Branch.vue';

export default {
  components: { Branch },
  data() {
    return {
      data: treeData.children,
    }
  },
  computed: {
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {
    delCondition(id) {
      let findDeleteItem = this.filterData(this.data, id)
      this.data = findDeleteItem
      console.log(findDeleteItem)
    },
    filterData(data, id) {
      var newData = data.filter(x => x.id !== id);
      newData.forEach(x => x.children && (x.children = this.filterData(x.children, id)));
      return newData;
    }
  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-setting {
  &-box {
    padding: 10px;
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    .el-button {
      color: #409EFF;
    }
    &-del {
      color: #fff !important;
    }
  }
}
</style>
