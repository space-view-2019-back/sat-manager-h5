<template>
  <div class="branch-container">
    <div v-for="item in data" :key="item.id">
      <Condition v-if="item.type === 'condition'" v-on="$listeners" :data="item" />
      <div v-if="item.type === 'branch' && item.children.length > 0" class="branch-container-box">
        <Branch :data="item.children" v-on="$listeners" />
        <div class="bottom-line">
          <div></div>
          <span> {{ item.logic }} </span>
          <div></div>
        </div>
        <div class="logic-btns">
          <el-button icon="el-icon-plus" size="mini">且 (AND)</el-button>
          <el-button icon="el-icon-plus" size="mini">或 (OR)</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Condition from './Condition.vue'
export default {
  components: {
    Condition
},
  props: {
    data: Array,
  },
  data() {
    return {
      value1: '',
      options: [{
          value: '选项1',
          label: '选项1'
        }, {
          value: '选项2',
          label: '选项2'
        }],
    }
  },
  computed: {
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {

  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.branch-container {
  &-box {
    padding: 10px 10px 0;
    margin-bottom: 10px;
    border: 1px solid #ddd;
  }
  .bottom-line {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      div {
        height: 1px;
        background-color: #ddd;
        flex: 1;
      }
      span {
        margin: 0 10px;
        color: #409EFF;
      }
    }
  .logic-btns {
    margin: 0 0 10px;
    width: 100%;
    text-align: left;
    .el-button {
      color: #409EFF;
    }
  }
}
</style>
