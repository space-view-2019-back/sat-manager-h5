<template>
  <div class="condition-container">
    <el-select v-model="value1" placeholder="搜索参数">
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      ></el-option>
    </el-select>
    <el-select class="rule-type" v-model="value2" placeholder="请选择规则类型">
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      ></el-option>
    </el-select>
    <div class="bottom-line">
      <div></div>
      <span>{{ data.logic }}</span>
      <div></div>
    </div>
    <div class="logic-btns" v-if="data.isLast">
      <el-button icon="el-icon-plus" size="mini" @click="addCondition(data.id, 'and')">
        且 (AND)
      </el-button>
      <el-button icon="el-icon-plus" size="mini" @click="addCondition(data.id, 'or')">
        或 (OR)
      </el-button>
      <el-button
        type="danger"
        class="logic-btns-del"
        size="mini"
        @click="delCondition(data.id)"
      >
        删除{{ data.id }}
      </el-button>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    data: Object,
  },
  data() {
    return {
      value1: '',
      value2: '',
      options: [
        {
          value: '选项1',
          label: '选项1',
        },
        {
          value: '选项2',
          label: '选项2',
        },
      ],
    }
  },
  computed: {},
  mounted() {},
  beforeDestroy() {},
  methods: {
    delCondition(id) {
      this.$emit('delCondition', id)
    },
    /**
     * 添加条件
     * @param { String } id 条件id
     * @param { 'and'| 'or' } type
     */
    addCondition(id, logic) {
      let newCondition = {
        id: this.$fun.getSnowFlakeId(),
        type: 'condition',
        data: '条件xx',
        logic: 'and / or',
        isLast: true
      }
      this.$emit('addCondition', id, newCondition, logic)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 10px;
  border: 1px dashed #ddd;
  margin-bottom: 10px;
  padding: 10px;
  .el-select {
    width: 100%;
  }
  .rule-type {
    margin-top: 10px;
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
      color: #409eff;
    }
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    .el-button {
      color: #409eff;
    }
    &-del {
      color: #fff !important;
    }
  }
}
</style>
