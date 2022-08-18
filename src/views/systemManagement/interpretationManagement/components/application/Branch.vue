<template>
  <div class="branch-container">
    <div v-for="(item, index) in data.children" :key="item.id">
      <!-- 条件 -->
      <Condition
        v-if="item.type === 'condition'"
        v-on="$listeners"
        :index="index"
        :data="item"
      />
      <!-- 分支 -->
      <div
        v-if="item.type === 'branch' && item.children.length > 0"
        class="branch-container-box"
      >
        <Branch :data="item" v-on="$listeners" />
        <div class="logic-text" v-if="!item.isLast">
          <span>{{ item.logic }}</span>
        </div>
        <div class="logic-btns" v-if="item.isLast">
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.id, 'and')"
          >
            且 (AND)
          </el-button>
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.id, 'or')"
          >
            或 (OR)
          </el-button>
          <el-button
            type="danger"
            plain
            class="logic-btns-del"
            size="mini"
            v-if="index !== 0"
            @click="delBranch(item.id)"
          >
            删除
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Condition from './Condition.vue'
import _ from 'lodash'
export default {
  components: {
    Condition,
  },
  props: {
    data: Object,
  },
  data() {
    return {
      value1: '',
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
    addBranch(id, logic) {
      let newBranch = this.createRandomConditionOrBranch('branch')
      let newCondition = this.createRandomConditionOrBranch('condition')
      newBranch.children = []
      newBranch.children.push(newCondition)
      this.$emit('addBranch', id, newBranch, logic)
    },
    delBranch(id) {
      this.$emit('delBranch', id)
    },
    /**
     * 创建随机条件或分支
     * @param { 'condition' | 'branch' } type
     */
    createRandomConditionOrBranch(type) {
      let snowId = this.$fun.getSnowFlakeId()
      let newItem = {
        id: snowId,
        type,
        form: null,
        logic: '',
        isLast: true,
      }
      if (type === 'condition') {
        newItem.form = {
          paramCode: '',
          ruleType: '',
          paramSize: 0,
          resendCount: 1,
          values: [],
        }
      }
      return newItem
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.branch-container {
  &-box {
    padding: 10px 10px 0;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    position: relative;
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
    margin: 0 0 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
