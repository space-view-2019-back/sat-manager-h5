<template>
  <div class="branch-container">
    <div v-for="item in data.children" :key="item.id">
      <!-- 条件 -->
      <Condition v-if="item.type === 'condition'" v-on="$listeners" :data="item" />
      <!-- 分支 -->
      <div
        v-if="item.type === 'branch' && item.children.length > 0"
        class="branch-container-box"
      >
        <Branch :data="item" v-on="$listeners" />
        <div class="bottom-line">
          <div></div>
          <span>{{ item.logic }}</span>
          <div></div>
        </div>
        <div class="logic-btns" v-if="item.isLast">
          <el-button
            icon="el-icon-plus"
            size="mini"
            @click="addBranch(item.id, 'and')"
          >
            且 (AND)
          </el-button>
          <el-button
            icon="el-icon-plus"
            size="mini"
            @click="addBranch(item.id, 'or')"
          >
            或 (OR)
          </el-button>
          <el-button
            type="danger"
            class="logic-btns-del"
            size="mini"
            @click="delBranch(item.id)"
          >
            删除{{ item.id }}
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
    delBranch() {
      this.$emit('delBranch', id)
    },
    /**
     * 创建随机条件或分支
     * @param { 'condition' | 'branch' } type
     */
    createRandomConditionOrBranch(type) {
      let snowId = this.$fun.getSnowFlakeId()
      return {
        id: snowId,
        type,
        data: '',
        logic: 'and / or',
        isLast: true,
      }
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
    margin: 0 0 10px;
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
