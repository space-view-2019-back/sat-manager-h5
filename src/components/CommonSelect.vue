<template>
  <div class="satellite-select__main-container">
    <div class="title">查询卫星选择</div>
    <div class="select-containers">
      <div class="satellite-select">
        <div class="title">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckAllChange"
            :disabled="radioOnly"
          >
            {{ `选择${title}` }}
          </el-checkbox>
          <span>{{ `${checkedSum}/${leafKeys.length}` }}</span>
        </div>
        <el-input placeholder="请输入" size="small" v-model="filterText"></el-input>
        <div class="el-table-scroll">
          <el-tree
            show-checkbox
            :data="treeData"
            node-key="id"
            :filter-node-method="filterNode"
            ref="tree"
            @check-change="checkChange"
            @check="handleCheck"
          ></el-tree>
        </div>
      </div>
      <div class="satellite-result">
        <div class="summary">
          <span>{{ `已选${title}` }}</span>
          <span>{{ `${checkedKeys.length}/${selectedLeafKeys.length}` }}</span>
        </div>
        <div class="el-table-scroll">
          <el-tree
            show-checkbox
            :data="checkData"
            default-expand-all
            node-key="id"
            ref="treeResult"
            @check-change="checkSelectedChange"
          ></el-tree>
        </div>
        <div class="bottom-btns">
          <el-button type="primary" size="small" @click="removeChecked">移除</el-button>
          <el-button type="primary" size="small" @click="removeAll">清空</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { uniqBy, cloneDeep } from 'lodash'

export default {
  components: {},
  props: {
    tree: {
      type: Array,
      default: () => {
        return []
      },
    },
    tabName: String,
    /* 是否仅支持单选 */
    radioOnly: Boolean,
    title: String,
  },
  mounted() {},
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val)
    },
    tabName(newValue, oldValue) {
      if (newValue && oldValue && newValue !== oldValue) {
        this.initTree(this.tree)
      }
    },
    tree: {
      handler: function (value) {
        this.initTree(value)
      },
      deep: true,
    },
  },
  data() {
    return {
      loading: false,
      filterText: '',
      isIndeterminate: false,
      checkAll: false,
      checkData: [],
      treeData: [],
      checkedKeys: [],
      timer: null,
      checkedSum: 0,
      leafKeys: [],
      selectedLeafKeys: [],
    }
  },
  methods: {
    /**
     * 初始化tree
     */
    async initTree(tree) {
      if (!this.radioOnly) {
        this.treeData = cloneDeep(tree)
      } else {
        /* 单选时，所有的父级节点都禁止勾选 */
        this.treeData = this.traverseTree(cloneDeep(tree))
      }
      /* 获取树所有叶子节点 */
      this.leafKeys = this.getTreeLeafKeys(this.treeData, 'id')
      this.$refs.tree.setCheckedKeys([])
      this.isIndeterminate = false
      this.checkAll = false
      this.checkData = []
      this.checkedKeys = []
      this.checkedSum = 0
      this.selectedLeafKeys = []
    },
    /**
     * 卫星全选事件
     * @param {Boolean} e 是否选中
     */
    handleCheckAllChange(e) {
      if (e) {
        this.$refs.tree.setCheckedKeys(this.leafKeys)
      } else {
        this.$refs.tree.setCheckedKeys([])
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
    handleCheck(data) {
      if (!this.radioOnly) return
      if (!data.children || !data.children.length) {
        console.log(data)
        this.$refs.tree.setCheckedKeys([])
        let keys = [data.id]
        this.$refs.tree.setCheckedKeys(keys)
        this.checkData = this.getCheckedTree(keys)
        this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData, 'id')
        this.checkedSum = this.$refs.tree.getCheckedKeys(true).length
        if (this.checkedSum === this.leafKeys.length) {
          this.checkAll = true
          this.isIndeterminate = false
        } else if (this.checkedSum === 0) {
          this.checkAll = false
          this.isIndeterminate = false
        } else {
          this.isIndeterminate = true
        }
        this.$refs.treeResult.setCheckedKeys(this.checkedKeys)
      } else {
        this.$message.warning('卫星仅支持单选')
        return
      }
    },
    checkChange(node, check) {
      if (this.radioOnly) return
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        let keys = this.$refs.tree.getCheckedKeys()
        this.checkData = this.getCheckedTree(keys)
        this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData, 'id')
        this.checkedSum = this.$refs.tree.getCheckedKeys(true).length
        if (this.checkedSum === this.leafKeys.length) {
          this.checkAll = true
          this.isIndeterminate = false
        } else if (this.checkedSum === 0) {
          this.checkAll = false
          this.isIndeterminate = false
        } else {
          this.isIndeterminate = true
        }
        this.$refs.treeResult.setCheckedKeys(this.checkedKeys)
      }, 100)
    },
    /**
     * 获取所有选中的叶子节key
     */
    getAllLeafCheckedKeys() {
      return this.$refs.tree.getCheckedKeys(true)
    },
    /**
     * 获取所有叶子节点组成的label
     */
    getAllLeafOptions() {
      return this.getTreeLeafKeys(this.treeData, 'label').map((e) => {
        return {
          label: e,
          value: e,
        }
      })
    },
    /**
     * 点击右侧选中列表的回调
     */
    checkSelectedChange() {
      this.checkedKeys = this.$refs.treeResult.getCheckedKeys(true)
    },
    /**
     * 获取已勾选数据组成的新树
     */
    getCheckedTree(keys) {
      let checkData = []
      this.treeData.forEach((e) => {
        let tempFather = {}
        if (keys.includes(e.id)) {
          checkData.push(e)
        } else if (e.children?.length) {
          tempFather.children = []
          e.children.forEach((v) => {
            let tempSon = {}
            if (keys.includes(v.id)) {
              tempFather.children.push(v)
            } else if (v.children?.length) {
              tempSon.children = []
              v.children.forEach((k) => {
                if (keys.includes(k.id)) {
                  tempSon.children.push(k)
                }
              })
              if (tempSon.children.length) {
                tempSon.id = v.id
                tempSon.label = v.label
                tempSon.disabled = v.disabled
                tempFather.children.push(tempSon)
              }
            }
          })
          if (tempFather.children.length) {
            tempFather.id = e.id
            tempFather.label = e.label
            tempFather.disabled = e.disabled
            checkData.push(tempFather)
          }
        }
      })
      return checkData
    },
    /**
     * 移除已勾选
     */
    removeChecked() {
      const keysAll = this.$refs.tree.getCheckedKeys(true)
      const keysToBeDeleted = this.$refs.treeResult.getCheckedKeys(true)
      const resultKeys = this.$arrayUtil.arrayDiff(keysAll, keysToBeDeleted)
      this.$refs.tree.setCheckedKeys(resultKeys)
      if (this.radioOnly && !resultKeys.length) {
        this.checkData = []
        this.isIndeterminate = false
        this.checkedSum = 0
        this.selectedLeafKeys = []
      }
      this.checkedKeys = []
    },
    removeAll() {
      this.$refs.tree.setCheckedKeys([])
      this.isIndeterminate = false
      this.checkedKeys = []
      this.checkData = []
      this.checkedSum = 0
      this.selectedLeafKeys = []
    },
    /**
     * 获取所有叶子节点组成的key
     */
    getTreeLeafKeys(tree, tag = 'id') {
      let leafKeys = []
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children)
          } else {
            leafKeys.push(e[tag])
          }
        })
      }
      treeLeafNode(tree)
      return leafKeys
    },
    /**
     * 遍历树
     */
    traverseTree(tree) {
      function recursion(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            e.disabled = true
            recursion(e.children)
          }
        })
      }
      recursion(tree)
      return tree
    },
  },
  computed: {},
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 100%;
  width: calc(100% - 30px);
  padding: 0 15px;
  .select-containers {
    display: flex;
    align-items: stretch;
    width: 100%;
    height: calc(100% - 32px);
    .satellite-select,
    .satellite-result {
      flex: 1;
      border: 1px solid #e4e7ed;
      padding: 10px;
      border-radius: 4px;
      margin-left: -1px;
      .el-table-scroll {
        height: calc(100% - 76px);
        width: 226px;
        overflow: auto;
      }
      .title {
        display: flex;
        justify-content: space-between;
        padding: 0 6px;
        height: 24px;
        line-height: 24px;
        color: #909399;
      }
      .el-input {
        width: calc(100% - 12px);
        margin: 10px 6px;
      }
      .el-tree {
        margin-left: 16px;
      }
    }
    .satellite-result {
      .summary {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 24px;
        span {
          color: #909399;
        }
      }
      .el-table-scroll {
        margin: 8px 0;
        width: 226px;
        height: calc(100% - 68px);
        overflow: auto;
      }
      .el-tree {
        margin-left: 6px;
      }
      .bottom-btns {
        text-align: right;
      }
    }
  }
}
</style>
