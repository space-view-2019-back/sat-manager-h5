<template>
  <div class="satellite-select__main-container">
    <div class="title">{{ title }}选择</div>
    <div class="select-containers">
      <div class="satellite-select tree-select">
        <div class="title" v-if="!isLazyLoading && !isSatelliteId">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckAllChange"
          >
            型号卫星
          </el-checkbox>
          <span>{{ `${checkedSum}/${leafKeys.length}` }}</span>
        </div>
        <el-input placeholder="请输入" size="small" v-model="filterText"></el-input>
        <div class="el-table-scroll">
          <!-- 同步加载 -->
          <el-tree
            :key="2"
            show-checkbox
            :data="treeData"
            node-key="id"
            :filter-node-method="filterNode"
            ref="tree"
            @check="checkChange"
          ></el-tree>
        </div>
      </div>
      <div class="satellite-result">
        <div class="summary">
          <span>{{ title }}选择</span>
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
          <el-button type="primary" size="small" @click="addChecked">添加</el-button>
        </div>
      </div>

      <div class="satellite-result">
        <div class="summary">
          <span>已选{{ title }}</span>
          <span>{{ `${checkedTreeQueryKeys.length}/${checkLeafKeys.length}` }}</span>
        </div>
        <div class="el-table-scroll">
          <el-tree
            :key="3"
            show-checkbox
            :data="checkQueryData"
            default-expand-all
            node-key="id"
            ref="treeQuery"
            @check="checkTreeQueryChange"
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

export default {
  props: {
    /* 是否是懒加载树 */
    isLazyLoading: Boolean,
    /* 懒加载树APi */
    lazyLoadingApi: String,
    isSatelliteId: {
      type: Boolean,
      default: false,
    },
    tree: {
      type: Array,
      default: () => {
        return []
      },
    },
    isInOrbit: Boolean,
    title: {
      type: String,
      default: '',
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val)
    },
    checkedSum() {
      if (this.leafKeys.length === this.checkedSum) {
        this.checkAll = true
      } else {
        this.checkAll = false
      }
    },
    isInOrbit() {
      this.checkData = []
      this.checkLeafKeys = []
      this.treeAll = []
      this.leafKeys = []
      this.checkedKeys = []
      this.selectedLeafKeys = []
      this.checkedTreeQueryKeys = []
      this.checkQueryData = []
      this.checkTreeNode = []
      this.$refs.tree.setCheckedKeys([])
      this.checkAll = false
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
      checkedTreeQueryKeys: [],
      checkLeafKeys: [],
      satelliteId: [],
      checkTreeNode: [],
      treeAll: [], // 完整的树
      oldSatelliteId: '',

      checkQueryData: [], // 已选参数列表
    }
  },
  methods: {
    getCheckedTreeQueryKeys() {
      return this.checkedTreeQueryKeys
    },
    getTreeQuery() {
      return [...this.checkQueryData]
    },
    getAllLeafCheckedKeys() {
      return [...new Set(this.checkLeafKeys)]
    },
    getOldSatelliteId() {
      return this.satelliteId
    },
    // 获取卫星数据
    async getTreeData() {
      try {
        const res = await BasicModel.getStyleBatchSateliteList()
        const { info, status } = res.data
        if (status) {
          this.setIsSatelite(info)
          this.treeData = info
          this.treeAll = JSON.parse(JSON.stringify(info))
          this.leafKeys = this.getTreeLeafKeys(this.treeData)
          // return resolve(info)
        }
      } catch (e) {
        console.error(e)
      }
    },
    /**
     * 添加指令
     */
    addChecked() {
      this.checkLeafKeys = []
      this.checkTreeNode = []
      let keys = this.$refs.treeResult.getCheckedNodes().map((node) => node.id)
      this.checkQueryData = this.getCheckedTree(this.treeAll, keys)
      this.getSelectedLeafKeys(this.checkQueryData, this.checkLeafKeys)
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
        if (item.children.length) {
          if (this.isSatelliteId) {
            item.disabled = true
          }
          this.setIsSatelite(item.children, item.satelliteName || item.label)
        } else {
          item.isSatelite = true
        }
      })
      return
    },

    /**
     * 卫星全选事件
     * @param {Boolean} e 是否选中
     */
    handleCheckAllChange(e) {
      if (e) {
        this.$refs.tree.setCheckedKeys(this.leafKeys)
        this.checkChange()
      } else {
        this.$refs.tree.setCheckedKeys([])
        this.checkChange()
      }
    },

    filterNode(value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },

    async checkChange() {
      this.checkData = []
      this.selectedLeafKeys = []

      this.satelliteId = []
      const nodes = this.$refs.tree.getCheckedNodes().filter((node) => node.isSatelite)
      this.checkedSum = nodes.length

      const keys = nodes.map((node) => node.id)
      this.satelliteId = keys
      const res = await BasicModel[this.lazyLoadingApi](keys)
      const { info } = res.data
      //   // 设置完整的树
      this.checkData = this.setTreeAll(info, nodes)

      this.getSelectedLeafKeys(this.checkData, this.selectedLeafKeys)
    },

    /**
     * 获取所有叶子节点组成的key
     */
    getSelectedLeafKeys(tree, data, tag = 'id') {
      let leafKeys = []
      const _this = this
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children)
          } else {
            e[tag].indexOf('PAR_') > -1 && leafKeys.push(e[tag])
            _this.checkTreeNode.push(e)
          }
        })
      }
      treeLeafNode(tree)
      data.push(...leafKeys)
    },
    // 设置完整的树形数据结构
    setTreeAll(info, nodes) {
      let children = []
      const setChildren = (data, nodes) => {
        data.forEach((item) => {
          const currentNode = nodes.find((n) => n.id === item.id) || {}

          if (!currentNode.id && item.children.length) {
            setChildren(item.children, nodes)
          }
          if (currentNode.id) {
            children = JSON.parse(JSON.stringify(info))
            this.setChildrenId(
              children,
              item.subId,
              item.label,
              currentNode.satelliteName
            )
            item.children = children
          }
        })
      }
      const treeAll = JSON.parse(JSON.stringify(this.treeData))
      setChildren(treeAll, nodes)
      this.treeAll = treeAll
      return children
    },

    setChildrenId(data, id, label, satelliteName) {
      data.forEach((item) => {
        if (item.children.length) {
          this.setChildrenId(item.children, id, label, satelliteName)
        } else if (item.id.length < 20) {
          item.tagName = `${label}_${item.id}`
          let newId = id.replace('SAT_', '')
          item.id = `PAR_${newId}_${item.id}`
          item.satelliteName = satelliteName
        }
      })
    },

    /**
     * 点击右侧选中列表的回调
     */
    checkSelectedChange() {
      this.checkedKeys = this.$refs.treeResult.getCheckedKeys(true)

      this.checkedKeys = this.checkedKeys.filter((key) => key.indexOf('PAR_') !== -1)
    },
    checkTreeQueryChange() {
      this.checkedTreeQueryKeys = this.$refs.treeQuery.getCheckedKeys(true)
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
      return recursion(treeData)
    },
    /**
     * 移除已勾选
     */
    removeChecked() {
      this.checkedTreeQueryKeys = []
      const checkTreeKey = this.$refs.treeResult.getCheckedKeys(true)
      const keysToBeDeleted = this.$refs.treeQuery.getCheckedKeys(true)
      const resolveKey = checkTreeKey.filter((key) => !keysToBeDeleted.includes(key))

      if (!keysToBeDeleted.length) return
      this.$refs.treeResult.setCheckedKeys(resolveKey)
      this.addChecked()
    },
    removeAll() {
      this.checkedTreeQueryKeys = []
      this.$refs.treeResult.setCheckedKeys([])
      this.addChecked()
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
  },
  mounted() {
    this.getTreeData()
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 533px;
  min-width: 850px;
  padding: 0 15px;
  .select-containers {
    display: flex;
    align-items: stretch;
    width: 100%;
    height: calc(100% - 32px);
    // .tree-select {
    .el-table-scroll {
      width: auto !important;
    }
    // }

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
