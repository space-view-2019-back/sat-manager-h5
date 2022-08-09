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
        v-for="item in ruleTypeoptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      ></el-option>
    </el-select>
    <div class="rule-values">
      <el-input placeholder="请输入值" v-model="startValue" clearable></el-input>
      <el-input
        placeholder="请输入值(右端点)"
        v-model="endValue"
        v-if="isEndValueExist"
        clearable
      ></el-input>
    </div>
    <div class="logic-text" v-if="!data.isLast">
      <span>{{ data.logic }}</span>
    </div>
    <div class="logic-btns" v-if="data.isLast">
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.id, 'and')"
      >
        且 (AND)
      </el-button>
      <el-button
        icon="el-icon-plus"
        size="mini"
        type="primary"
        plain
        @click="addCondition(data.id, 'or')"
      >
        或 (OR)
      </el-button>
      <el-button
        type="danger"
        plain
        class="logic-btns-del"
        size="mini"
        v-if="index !== 0"
        @click="delCondition(data.id)"
      >
        删除
      </el-button>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    data: Object,
    index: Number,
  },
  data() {
    return {
      value1: '',
      value2: '',
      startValue: null,
      endValue: null,
      isEndValueExist: true,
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
      ruleTypeoptions: [
        {
          value: 'gt',
          label: '大于',
          type: 'single',
        },
        {
          value: 'ge',
          label: '大于等于',
          type: 'single',
        },
        {
          value: 'lt',
          label: '小于',
          type: 'single',
        },
        {
          value: 'le',
          label: '小于等于',
          type: 'single',
        },
        {
          value: 'eq',
          label: '等于',
          type: 'single',
        },
        {
          value: 'ne',
          label: '不等于',
          type: 'single',
        },
        {
          value: 'between',
          label: '在范围内',
          type: 'double',
        },
        {
          value: 'notBetween',
          label: '不在范围内',
          type: 'double',
        },
      ],
    }
  },
  watch: {
    value2(newValue) {
      const findItem = this.ruleTypeoptions.find((e) => {
        return e.value === newValue
      })
      if (findItem.type === 'single') {
        this.isEndValueExist = false
        this.endValue = null
      } else {
        this.isEndValueExist = true
      }
    },
  },
  computed: {},
  mounted() {},
  beforeDestroy() {},
  methods: {
    /**
     *
     * @param {*} id
     */
    endValueExistOrNot() {},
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
        logic: '',
        isLast: true,
      }
      this.$emit('addCondition', id, newCondition, logic)
    },
  },
}
</script>

<style lang="scss" scoped>
.condition-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 10px;
  border: 1px dashed #ddd;
  margin-bottom: 10px;
  padding: 10px;
  position: relative;
  .el-select {
    width: 100%;
  }
  .rule-type {
    margin-top: 10px;
  }
  .rule-values {
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    width: 100%;
    .el-input:first-child {
      margin-right: 10px;
    }
  }
  .logic-text {
    display: inline-block;
    position: absolute;
    left: 50%;
    bottom: -8px;
    width: 30px;
    background-color: #fff;
    text-align: center;
    color: #409eff;
    margin-left: -15px;
    height: 16px;
    line-height: 16px;
  }
  .logic-btns {
    width: 100%;
    text-align: left;
    margin-top: 10px;
  }
}
</style>
