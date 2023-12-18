<template>
  <div class="branch-container">
    <div
      v-for="(item, index) in data.children"
      :key="item.fakeId"
      :class="[index % 2 === 0 ? 'branch1' : 'branch2']"
      :style="{ marginBottom: item.isLast ? '10px' : '24px' }"
    >
      <!-- 条件 -->
      <Condition
        v-if="item.type === 'condition'"
        v-on="$listeners"
        v-bind="$attrs"
        :index="index"
        :class="[index % 2 === 0 ? 'condition1' : 'condition2']"
        :data="item"
      />
      <!-- 分支 -->
      <div
        v-if="item.type === 'branch' && item.children.length > 0"
        class="branch-container-box"
      >
        <Branch :data="item" v-on="$listeners" v-bind="$attrs" />
        <div class="logic-text" v-if="!item.isLast">
          <div class="logic-text-line"></div>
          <span>{{ item.logic === 'or' ? '或' : '且' }}</span>
          <div class="logic-text-line"></div>
        </div>
        <div class="logic-btns" v-if="item.isLast && !readonly">
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'and')"
          >
            且
          </el-button>
          <el-button
            icon="el-icon-plus"
            size="mini"
            type="primary"
            plain
            @click="addBranch(item.fakeId, 'or')"
          >
            或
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
import Condition from './Condition.vue'
import _ from 'lodash'
import { createBranchCondition } from '../data/basicData'
import { mapState } from 'vuex'

export default {
  components: {
    Branch: () => import('./Branch'),
    Condition,
  },
  props: {
    data: Object,
  },
  data() {
    return {}
  },
  computed: {
    ...mapState({
      readonly: (state) => state.faultManagement.readonly,
    }),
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
  .branch1 {
    background-color: #d7e3fc;
  }
  .branch2 {
    background-color: #f5edff;
  }
  .condition1 {
    background-color: #ebf7e6;
  }
  .condition2 {
    background-color: #e8f6fd;
  }
  .logic-text {
    display: inline-block;
    position: absolute;
    display: flex;
    align-items: center;
    width: 100%;
    bottom: -20px;
    left: 0;
    text-align: center;
    color: #409eff;
    height: 16px;
    line-height: 16px;
    .logic-text-line {
      flex: 1;
      height: 1px;
      background-color: #e4e7ed;
      &:first-child {
        margin-right: 20px;
      }
      &:last-child {
        margin-left: 20px;
      }
    }
  }
  .logic-btns {
    margin: 0 0 10px;
    width: 100%;
    text-align: left;
  }
}
</style>
