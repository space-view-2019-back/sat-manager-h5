<template>
  <div class="rule-list-filter-bar">
    <el-button icon="el-icon-plus" @click="addTag"></el-button>
    <el-tag
      v-for="(item, index) in arr"
      :key="item.id"
      @close="delTag(index)"
      closable
      class="filter-bar-tag"
    >
      <img
        src="http://sf1-ttcdn-tos.pstatp.com/obj/appbuilder/icon/lark_flow_message.png"
      />
      <span>{{ item.name }}</span>
    </el-tag>
  </div>
</template>

<script>
import globalFunction from 'utils/globalFunction'

export default {
  components: {},
  data() {
    return {
      arr: [
        { id: 1001, name: 1001 },
        { id: 1002, name: 1002 },
        { id: 1003, name: 1003 },
        { id: 1004, name: 1004 },
      ],
    };
  },
  created() {},
  methods: {
    addTag() {
      let snowId = globalFunction.getSnowFlakeId()
      console.log(snowId);
      this.arr.push({
        id: snowId,
        name: snowId
      })
    },
    delTag(index) {
      this.arr.splice(index, 1)
    },
  },
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-list-filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px;
  .el-button {
    width: 39px;
    padding: 6px;
    margin-right: 10px;
    font-size: 24px;
  }
  .filter-bar-tag {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 5px 10px 5px 0;
    height: 36px;
    img {
      width: 22px;
      height: 22px;
    }
    span {
      margin: 0 5px;
    }
  }
}
</style>
