<template>
  <div class="condition-setting">
    <Branch
      :data="data"
      @addCondition="addCondition"
      @delCondition="delCondition"
      @addBranch="addBranch"
      @delBranch="delBranch"
      class="condition-setting-box"
    />
    <div class="logic-btns" v-if="data.isLast">
      <el-button icon="el-icon-plus" size="mini" @click="addBranch(null, 'and')">
        且 (AND)
      </el-button>
      <el-button icon="el-icon-plus" size="mini" @click="addBranch(null, 'or')">
        或 (OR)
      </el-button>
    </div>
  </div>
</template>

<script>
import { treeData } from './condition.js'
import Branch from './Branch.vue'
import _ from 'lodash'
import Condition from './Condition.vue'

export default {
  components: { Branch, Condition },
  data() {
    return {
      data: treeData,
    }
  },
  computed: {},
  mounted() {},
  beforeDestroy() {},
  methods: {
    /**
     * 添加条件
     */
    addCondition(id, content, logic) {
      this.addConditionAction(this.data.children, id, content, logic)
    },
    /**
     * 添加条件行为
     */
    addConditionAction(tree, id, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.id === id && item.type !== 'branch') {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.type === 'branch' && item.children?.length) {
          newItem = this.addConditionAction(item.children, id, content, logic)
          console.log(newItem)
          if (newItem?.id) {
            return true
          }
        }
      })
      console.log(newItem)
      return newItem
    },
    /**
     * 删除条件
     */
    delCondition(id) {
      let findDeleteItem = this.filterData(this.data.children, id)
      this.data.children = findDeleteItem
      console.log(findDeleteItem)
    },
    /**
     * 最外层添加分支，将上边已设条件括起来并添加一个分支
     */
    addBranch(id, content, logic) {
      console.log(id, content, logic)
      this.addBranchAction(this.data.children, id, content, logic)
    },
    /**
     * 添加分支行为
     */
    addBranchAction(tree, id, content, logic) {
      let newItem = null
      newItem = tree.find((item, index) => {
        if (item.id === id) {
          item.logic = logic
          item.isLast = false
          tree.splice(index + 1, 0, content)
          return true
        } else if (item.children?.length) {
          newItem = this.addBranchAction(item.children, id, content, logic)
          if (newItem?.id) {
            return true
          }
        }
      })
      return newItem
    },
    /**
     * 删除分支
     */
    delBranch(id) {
      console.log(id)
    },
    filterData(data, id) {
      var newData = data.filter((item, index) => {
        if (item.id !== id) {
          return true
        } else {
          //找到要删除的item,item必须大于0才允许删除
          if (index > 0) {
            data[index-1]['logic'] = "and / or"
            data[index-1]['isLast'] = true
          } else {
            return true
          }
        }
      })
      newData.forEach((item) => {
        if (item.children) {
          item.children = this.filterData(item.children, id)
        }
      })
      return newData
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.condition-setting {
  &-box {
    padding: 10px;
    border: 1px solid #ccc;
  }
  .logic-btns {
    margin-top: 10px;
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
