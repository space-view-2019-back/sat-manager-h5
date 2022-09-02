<template>
  <div class="branch-container">
    <div v-for="(item, index) in data.children" :key="item.fakeId">
      <!-- 条件 -->
      <FaultCondition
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
        <FlowBranch :data="item" v-on="$listeners" />
        <div class="logic-text" v-if="!item.isLast">
          <span>{{ item.logic }}</span>
        </div>
        <div class="logic-btns" v-if="item.isLast">
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'and')"
          >
            且 (AND)
          </el-button>
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'or')"
          >
            或 (OR)
          </el-button>
          <el-button
            type="danger"
            plain
            class="logic-btns-del"
            size="mini"
            v-if="index !== 0"
            @click="delBranch(item.fakeId)"
          >
            删除
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FaultCondition from './FaultCondition.vue'
import _ from 'lodash'
import { createBranchCondition } from '../data/basicData'

export default {
  components: {
    FaultBranch: () => import('./FaultBranch'),
    FaultCondition,
  },
  props: {
    data: Object,
  },
  data() {
    return {}
  },
  methods: {
    addBranch(fakeId, logic) {
      let newBranch = createBranchCondition()
      this.$emit('addBranch', fakeId, newBranch, logic)
    },
    delBranch(fakeId) {
      this.$emit('delBranch', fakeId)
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
