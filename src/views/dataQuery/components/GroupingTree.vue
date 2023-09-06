<template>
  <div class="satellite-select__main-container">
    <div class="title" v-if="!rightHide">{{ title }}选择</div>
    <div class="select-containers">
      <!-- 指令选择 -->

      <div class="satellite-select tree-select" :class="{ hideBorder: rightHide }">
        <div class="title" v-if="!rightHide">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckAllChange"
          >
            {{ checkBoxText }}
          </el-checkbox>
          <span>{{ `${checkedSum}/${leafKeys.length}` }}</span>
        </div>
        <el-input placeholder="请输入" size="small" v-model="filterText"></el-input>
        <div class="el-table-scroll">
          <el-tree
            :key="1"
            :props="{
              label: 'label',
              children: 'children',
              isLeaf: 'leaf',
            }"
            :load="loadNode"
            show-checkbox
            node-key="id"
            ref="lazyTree"
            lazy
            expand-on-click-node
            :filter-node-method="filterNode"
            @check="handleLazyCheck"
          ></el-tree>
        </div>
      </div>

      <!-- 所选指令 -->
      <div class="satellite-result" v-if="!rightHide">
        <div class="summary">
          <span>所选{{ name }}</span>
          <span>{{ `${checkedKeys.length}/${selectedLeafKeys.length}` }}</span>
        </div>
        <div class="el-table-scroll">
          <el-tree
            :key="3"
            show-checkbox
            :data="checkData"
            default-expand-all
            node-key="id"
            ref="treeResult"
            @check="checkSelectedChange"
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
import BasicModel from 'api/sat-ait/BaiscModel'
import arrayUtil from 'utils/arrayUtil'
export default {
  props: {
    titleCheckBox: Boolean,
    /* 懒加载树APi */
    lazyLoadingApi: String,
    checkBoxText: String,
    name: String,
    rightHide: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: '',
    },
    testData: Array,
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
      keysAll: [],

      treeAll: [], // 完整的树
      oldSatelliteId: '',
    }
  },
  methods: {
    getCheckedNodes() {
      let node = this.$refs.lazyTree
        .getCheckedNodes()
        .map((node) => {
          if (node.children.length) {
            return node.children
          }
          return node
        })
        .flat()
      node = node.filter((item) => item.id?.indexOf('PAR_') > -1)

      // 去重
      node = arrayUtil.duplicateRemoval(node)
      return node
    },
    getCheckedKeys() {
      return this.$refs.lazyTree.getCheckedKeys(true)
    },
    setCheckedKeys(data) {
      this.$refs.lazyTree.setCheckedKeys(data)
    },
    getCheckData() {
      console.log(this.checkData, 'stringify-checkData')
      return JSON.parse(JSON.stringify(this.checkData))
    },
    // 遥测参数全选框
    telemeterQueryAllChange(e) {
      if (e) {
        this.$refs.lazyTree.setCheckedKeys([])
        this.checkChange()
      } else {
        this.checkedKeys = this.$refs.lazyTree.getCheckedKeys(true)
        setTimeout(() => {
          this.$refs.treeResult.setCheckedKeys(this.checkedKeys)
        }, 10)
      }
    },

    /**
     * 点击右侧选中列表的回调
     */
    checkSelectedChange() {
      this.checkedKeys = this.$refs.treeResult.getCheckedKeys(true)
    },
    /**
     * 获取所有选中的叶子节key
     */
    getAllLeafCheckedKeys() {
      const ids = []
      const getId = (data = []) => {
        if (Array.isArray(data)) {
          data.forEach((node) => {
            if (node.children.length) {
              getId(node.children)
            } else {
              if (!node.isSatelite && node.sateliteId && !node.isOderGrouping) {
                ids.push(node.id)
              }
            }
          })
        }
      }
      getId(this.checkData)
      return ids
    },
    /**
     * 递归设置卫星节点
     */
    setIsSatelite(data, label) {
      data.forEach((item) => {
        if (label) {
          item.satelliteName = item.satelliteName
            ? `${item.satelliteName}/${label}/${item.label}`
            : `${label}/${item.label}`
        }
        this.keysAll.push(item.id)
        item.isSatelite = true
        if (item.children?.length) {
          this.setIsSatelite(item.children,  item.satelliteName || item.label)
        }
      })
    },

    /**
     * 卫星节点的children赋值sateliteId
     */
    setNodeSatelliteId(tree, id, parent) {
      if (!Array.isArray(tree)) return
      tree.forEach((e) => {
        e.sateliteId = id
        if (e.children && e.children.length) {
          this.setNodeSatelliteId(e.children, id, parent)
        }
        if (!e.children.length) {
          e.tagName = `${parent.label}`
          let newId = id.replace('SAT_', '')
          e.id = `PAR_${newId}_${e.id}`
          e.satelliteName = parent.satelliteName
        }
      })
    },

    setNode(data, id, info, parent) {
      data.forEach((item) => {
        if (item.id !== id && item.children.length) {
          this.setNode(item.children, id, info, parent)
        }
        if (item.id == id) {
          item.children = info
          this.setNodeSatelliteId(item.children, item.subId, parent)
        }
      })
    },

    async loadNode(node, resolve) {
      /* 初始化时调用卫星接口 */
      if (!node.data) {
        const res = await BasicModel.getStyleBatchSateliteList()
        const { info, status } = res.data
        if (status) {
          this.setIsSatelite(info)
          this.treeAll = JSON.parse(JSON.stringify(info))
          this.keysAll = [...new Set(this.keysAll)]
          return resolve(info)
        }
      }
      /* 点击卫星叶子节点 */
      if (!node.data?.children?.length && node.data.isSatelite) {
        try {
          let query = [node.data.id]
          const res = await BasicModel[this.lazyLoadingApi](query)
          const { info, status } = res.data
          if (status) {
            // 第一级设置标记
            info.forEach((item) => {
              item.isOderGrouping = true
            })
            this.treeAll.forEach((item) => {
              if (item.id !== node.data.id && item.children.length) {
                this.setNode(item.children, node.data.id, info, node.data)
              }
            })
            this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
            return resolve(info)
          }
        } catch (error) {
          console.log(error)
        }
      }
      /* 参数节点 */
      if (node.data?.children?.length) {
        return resolve(node.data?.children)
      }

      resolve([])
    },
    filterNode(value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
    /**
     * 懒加载勾选事件
     */
    handleLazyCheck(data, checked) {
      // 设置选中的节点
      this.checkData = this.getCheckedTree(this.treeAll, checked.checkedKeys)
      this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
    },
    /**
     * 卫星全选事件
     * @param {Boolean} e 是否选中
     */
    handleCheckAllChange(e) {
      if (e) {
        this.$refs.lazyTree.setCheckedKeys(this.keysAll)
        // 设置选中的节点
        this.checkData = this.getCheckedTree(this.treeAll, this.keysAll)
        setTimeout(() => {
          this.checkSelectedChange()
        }, 10)
      } else {
        this.$refs.lazyTree.setCheckedKeys([])
        this.checkData = this.getCheckedTree(this.treeAll, [])
        this.$refs.treeResult.setCheckedKeys(this.selectedLeafKeys)
        setTimeout(() => {
          this.$refs.treeResult.setCheckedKeys(this.checkedKeys)
        }, 10)
      }
    },
    /**
     * 获取已勾选keys,获取新组成的tree
     */
    getCheckedTree(treeData, keys) {
      function recursion(tree) {
        if (!tree || !Array.isArray(tree)) return
        let checkData = []
        tree.forEach((e) => {
          let tempFather = {}
          if (keys.includes(e.id)) {
            checkData.push(e)
          } else if (e.children?.length) {
            tempFather.children = []
            let newTree = recursion(e.children)
            if (newTree.length) {
              tempFather.id = e.id
              tempFather.label = e.label
              tempFather.children.push(...newTree)
              checkData.push(tempFather)
            }
          }
        })
        return checkData
      }
      console.log(recursion(treeData), 'recursion(treeData)')
      return recursion(treeData)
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
     * 移除已勾选
     */
    removeChecked() {
      let refName = 'lazyTree'
      /* 获取checkData所有选中和未选中的key */
      const keysAll = this.getTreeLeafKeys(this.checkData)
      /* 获取checkData待删除的keys */
      const keysToBeDeleted = this.$refs.treeResult.getCheckedKeys(true)
      if (!keysToBeDeleted.length) return
      let resultKeys = this.$arrayUtil.arrayDiff(keysAll, keysToBeDeleted)
      /* 移除所有的半选的 */
      this.$refs[refName].setCheckedKeys(resultKeys)
      this.checkedKeys = []
      // this.setHalfCheckedKeys('lazyTree', halfCheckedKeys)
      this.checkData = this.getCheckedTree(this.treeAll, resultKeys)
      this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
    },
    removeAll() {
      this.$refs.lazyTree.setCheckedKeys([])
      this.checkData = []
      this.selectedLeafKeys = []
    },
  },
  watch: {
    filterText(val) {
      this.$refs.lazyTree.filter(val)
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 533px;
  // min-width: 650px;
  padding: 0 15px;
  .select-containers {
    display: flex;
    align-items: stretch;
    width: 100%;
    height: calc(100% - 32px);
    .el-table-scroll {
      width: auto !important;
    }

    .satellite-select,
    .satellite-result {
      flex: 1;
      border: 1px solid #e4e7ed;
      padding: 10px;
      border-radius: 4px;
      margin-left: -1px;
      .el-table-scroll {
        height: calc(100% - 76px);
        width: 242px;
        overflow: auto;
        &::-webkit-scrollbar {
          display: block !important;
          width: 6px;
          height: 6px;
        }
        &::-webkit-scrollbar-track {
          border-radius: 2px;
        }
        /* 纵向滚动条 */
        &::-webkit-scrollbar-thumb:horizontal {
          border-radius: 3px;
          background-color: #ccc;
        }
        &::-webkit-scrollbar-thumb:hover {
          background: #e2e2e2;
        }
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
        ::v-deep .el-tree-node__content {
          display: block !important;
        }
        ::v-deep .el-tree-node__children {
          overflow: visible !important;
        }
      }
    }
    .hideBorder {
      border: 0;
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
        width: 242px;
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
