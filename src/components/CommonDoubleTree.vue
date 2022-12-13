<template>
  <div class="satellite-select__main-container">
    <div class="title">{{ title }}选择</div>
    <div class="select-containers">
      <div class="satellite-select">
        <div class="title">
          <el-checkbox
            :indeterminate="isIndeterminate"
            v-model="checkAll"
            @change="handleCheckAllChange"
          >
            {{ title }}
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
import { uniqBy } from 'lodash'
import SatelliteModel from 'api/sat-basic/SatelliteModel'

export default {
  props: {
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
    }
  },
  methods: {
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
    checkChange() {
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        const keys = this.$refs.tree.getCheckedKeys()
        this.checkData = this.getCheckedTree(keys)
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
      }, 100)
    },
    /**
     * 获取所有选中的叶子节key
     */
    getAllLeafCheckedKeys() {
      return this.$refs.tree.getCheckedKeys(true)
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
                tempFather.children.push(tempSon)
              }
            }
          })
          if (tempFather.children.length) {
            tempFather.id = e.id
            tempFather.label = e.label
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
      this.checkedKeys = []
    },
    removeAll() {
      this.$refs.tree.setCheckedKeys([])
      this.getTreeLeafKeys(this.treeData)
      this.checkedKeys = []
    },
    getTreeLeafKeys(tree) {
      console.log(tree)
      let leafKeys = []
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children)
          } else {
            leafKeys.push(e.id)
          }
        })
      }
      treeLeafNode(tree)
      return leafKeys
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 533px;
  width: 530px;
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
