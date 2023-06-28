<template>
  <div class="satellite-select__main-container">
    <div class="title">{{ title }}选择</div>
    <div class="select-containers">
      <div class="satellite-select">
        <div class="title" v-if="!isLazyLoading">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckAllChange"
          >
            {{ title }}
          </el-checkbox>
          <span>{{ `${checkedSum}/${leafKeys.length}` }}</span>
        </div>
        <div class="title" v-else>
          {{ title }}
        </div>
        <el-input placeholder="请输入" size="small" v-model="filterText"></el-input>
        <div class="el-table-scroll">
          <!-- 懒加载 -->
          <el-tree
            v-if="isLazyLoading"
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
          <!-- 同步加载 -->
          <el-tree
            v-else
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
          <span>所选{{ title }}</span>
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
            :expand-on-click-node="false"
          >
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span>{{ node.label }}</span>
              <span v-if="data.value?.startsWith('PAR')">
                <el-button
                  type="text"
                  size="mini"
                  @click="() => setMainParam(data)"
                  :class="{ isActive: mainParamKeys.includes(data.value) }"
                >
                  主参数
                </el-button>
              </span>
            </span>
          </el-tree>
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
import { uniqBy } from 'lodash'
import BasicModel from 'api/sat-ait/BaiscModel'

export default {
  props: {
    /* 是否是懒加载树 */
    isLazyLoading: Boolean,
    /* 懒加载树APi */
    lazyLoadingApi: String,
    tree: {
      type: Array,
      default: () => {
        return []
      },
    },
    title: {
      type: String,
      default: '',
    },
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val)
    },
    tree: {
      handler: function (value) {
        /* 重置数据 */
        Object.assign(this.$data, this.$options.data())
        this.$refs.tree?.setCheckedKeys([])
        this.$refs.lazyTree?.setCheckedKeys([])
        /* 初始化 */
        this.treeData = value
        this.leafKeys = this.getTreeLeafKeys(value)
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

      treeAll: [], // 完整的树
      oldSatelliteId: '',

      mainParamKeys: [], //已设置主参数key
    }
  },
  methods: {
    /**
     * 递归设置卫星节点
     */
    setIsSatelite(data) {
      data.forEach((item) => {
        item.isSatelite = true
        if (item.children.length) {
          item.disabled = true
          this.setIsSatelite(item.children)
        }
      })
      return
    },

    setNode(data, id, info) {
      data.forEach((item) => {
        if (item.id !== id && item.children.length) {
          this.setNode(item.children, id, info)
        }
        if (item.id == id) {
          item.children = info
          this.setNodeSatelliteId(item.children, id)
        }
      })
    },

    /**
     * 卫星节点的children赋值sateliteId
     */
    setNodeSatelliteId(tree, id) {
      if (!Array.isArray(tree)) return
      tree.forEach((e) => {
        e.sateliteId = id
        if (e.children && e.children.length) {
          this.setNodeSatelliteId(e.children, id)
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
          return resolve(info)
        }
      }
      /* 点击卫星叶子节点 */
      if (!node.data?.children?.length && node.data.isSatelite) {
        try {
          if (!this.lazyLoadingApi) return resolve([])
          const res = await BasicModel[this.lazyLoadingApi](node.data.id)
          const { info, status } = res.data
          if (status) {
            this.treeAll.forEach((item) => {
              if (item.id !== node.data.id && item.children.length) {
                this.setNode(item.children, node.data.id, info)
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
    /**
     * 懒加载勾选事件
     */
    handleLazyCheck(data, checked) {
      console.log(checked)
      if (data.isSatelite) {
        this.$refs.lazyTree.setCheckedKeys([])
        if (checked.checkedKeys.length) {
          this.$refs.lazyTree.setCheckedKeys([data.id])
          this.checkData = this.getCheckedTree(this.treeAll, [data.id])
        } else {
          this.checkData = []
        }
        // 如果点击的是卫星
      } else if (data.sateliteId !== this.oldSatelliteId) {
        // 如果点击的不是卫星且是不同卫星的子节点
        this.$refs.lazyTree.setCheckedKeys([])
        this.$refs.lazyTree.setCheckedKeys([data.id])
        this.checkData = this.getCheckedTree(this.treeAll, [data.id])
      } else {
        // 同一卫星内部点击
        this.checkData = this.getCheckedTree(this.treeAll, checked.checkedKeys)
      }
      this.oldSatelliteId = data.sateliteId
      this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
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
    checkChange() {
      const keys = this.$refs.tree.getCheckedKeys()
      this.checkData = this.getCheckedTree(this.treeData, keys)
      this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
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
    },
    /**
     * 获取所有选中的叶子节key和主键
     */
    getMainGuidListAndSubGuidList() {
      let allLeafCheckedKeys = this.getTreeLeafKeys(this.checkData)
      let mainGuidList
      let subGuidList
      if (allLeafCheckedKeys.includes(this.mainParamKeys[0])) {
        mainGuidList = [...this.mainParamKeys]
        subGuidList = allLeafCheckedKeys.filter((e) => e !== this.mainParamKeys[0])
      } else {
        mainGuidList = []
        subGuidList = [...allLeafCheckedKeys]
      }
      return [mainGuidList, subGuidList]
    },
    /**
     * 点击右侧选中列表的回调
     */
    checkSelectedChange() {
      this.checkedKeys = this.$refs.treeResult.getCheckedKeys(true)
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
      let refName = this.isLazyLoading ? 'lazyTree' : 'tree'
      /* 获取checkData所有选中和未选中的key */
      const keysAll = this.getTreeLeafKeys(this.checkData)
      /* 获取checkData待删除的keys */
      const keysToBeDeleted = this.$refs.treeResult.getCheckedKeys(true)
      if (!keysToBeDeleted.length) return
      let resultKeys = this.$arrayUtil.arrayDiff(keysAll, keysToBeDeleted)
      /* 移除所有的半选的 */
      this.$refs[refName].setCheckedKeys(resultKeys)
      this.checkedKeys = []
      if (this.isLazyLoading) {
        this.checkData = this.getCheckedTree(this.treeAll, resultKeys)
        this.selectedLeafKeys = this.getTreeLeafKeys(this.checkData)
      } else {
        this.checkChange()
      }
    },
    removeAll() {
      if (!this.isLazyLoading) {
        this.$refs.tree.setCheckedKeys([])
        this.checkedKeys = []
        this.checkChange()
      } else {
        this.$refs.lazyTree.setCheckedKeys([])
        this.checkData = []
        this.selectedLeafKeys = []
      }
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
     * 获取所有节点组成的key
     */
    getTreeAllKeys(tree, tag = 'id') {
      let allKeys = []
      function treeNode(tree) {
        tree.forEach((e) => {
          allKeys.push(e[tag])
          if (e.children && e.children.length) {
            treeNode(e.children)
          }
        })
      }
      treeNode(tree)
      return allKeys
    },
    /**
     * 获取tree所有叶子节点组成的options
     */
    getAllLeafOptions(tree = []) {
      return this.getTreeLeafKeys(tree, 'label').map((e) => {
        return {
          label: e,
          value: e,
        }
      })
    },
    /**
     * 设置主参数
     */
    setMainParam(value) {
      if (this.mainParamKeys[0] === value.value) {
        this.mainParamKeys = []
      } else {
        this.mainParamKeys = [value.value]
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 533px;
  width: 650px;
  padding: 0 15px;
  .select-containers {
    display: flex;
    align-items: stretch;
    width: 100%;
    height: calc(100% - 32px);
    .satellite-select {
      flex: 2;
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
      flex: 3;
      border: 1px solid #e4e7ed;
      padding: 10px;
      border-radius: 4px;
      margin-left: -1px;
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
        height: calc(100% - 68px);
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
        .custom-tree-node {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 14px;
          padding-right: 8px;
          .el-button {
            color: #909399;
          }
          .isActive {
            color: #409eff;
          }
        }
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
