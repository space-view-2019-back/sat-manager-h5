<template>
  <div class="satellite-select__main-container">
    <div class="title">查询卫星选择</div>
    <div class="select-containers">
      <!-- 型号卫星 -->
      <div class="satellite-select">
        <el-input
          placeholder="请输入"
          size="small"
          v-model="filterText"
        ></el-input>
        <div class="el-table-scroll">
          <el-tree
            :props="{
              label: 'label',
              children: 'children',
              isLeaf: 'leaf',
            }"
            :load="loadNode"
            show-checkbox
            node-key="id"
            ref="tree"
            lazy
            :filter-node-method="filterNode"
            @check="handleTreeCheck"
          ></el-tree>
        </div>
      </div>

      <!-- 参数选择, 单选(handleSubTreeCheck)和多选(handleSubTreeChange)两种情况 -->
      <div class="satellite-result">
        <div class="title">
          <span>参数选择</span>
          <span>{{ `${subTreeCheckedSum}/${subTreeLeaf.length}` }}</span>
        </div>
        <div class="el-table-scroll">
          <el-tree
            default-expand-all
            show-checkbox
            :data="subTreeData"
            node-key="id"
            ref="subTree"
            @check-change="handleSubTreeChange"
          ></el-tree>
        </div>
        <div class="bottom-btns">
          <el-button type="primary" size="small" @click="removeSubTreeChecked">
            移除
          </el-button>
          <el-button type="primary" size="small" @click="removeSubTreeAll">
            清空
          </el-button>
        </div>
      </div>

      <!-- 已选参数 -->
      <div class="satellite-result">
        <div class="summary">
          <span>{{ `已选${title}` }}</span>
          <span>
            {{
              `${selectedSubTreeCheckedKeys.length}/${selectedSubTreeLeaf.length}`
            }}
          </span>
        </div>
        <div class="el-table-scroll">
          <el-tree
            show-checkbox
            :data="selectedSubTreeData"
            default-expand-all
            node-key="id"
            ref="selectedSubTree"
            @check-change="handleSelectedSubcheckChange"
          ></el-tree>
        </div>
        <div class="bottom-btns">
          <el-button
            type="primary"
            size="small"
            @click="removeSelectedSubTreeChecked"
          >
            移除
          </el-button>
          <el-button
            type="primary"
            size="small"
            @click="removeSelectedSubTreeAll"
          >
            清空
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { uniqBy, cloneDeep } from "lodash";
import BasicModel from "api/sat-ait/BaiscModel";
export default {
  props: {
    tree: {
      type: Array,
      default: () => {
        return [];
      },
    },
    tabName: String,
    title: String,
  },
  mounted() {
    // this.initTree(tree);
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    },
    // tabName(newValue, oldValue) {
    //   if (newValue && oldValue && newValue !== oldValue) {
    //     this.initTree(this.tree)
    //   }
    // },
    // tree: {
    //   handler: function (value) {
    //     this.initTree(value)
    //   },
    //   deep: true,
    // },
  },
  data() {
    return {
      loading: false,
      filterText: "",

      treeData: [],

      /* 参数选择树 */
      subTreeData: [],
      /* 参数选择叶子节点列表 */
      subTreeLeaf: [],
      /* 参数选择已选叶子节点总数 */
      subTreeCheckedSum: 0,

      /* 已选参数树 */
      selectedSubTreeData: [],
      /*已选参数叶子节点列表 */
      selectedSubTreeLeaf: [],
      /* 已选参数已选叶子节点key */
      selectedSubTreeCheckedKeys: [],

      checkedKeys: [],
      timer: null,
      checkedSum: 0,
      leafKeys: [],
      selectedLeafKeys: [],
    };
  },
  methods: {
    setIsSatelite(data) {
      data.forEach((item) => {
        item.isSatelite = true;
        if (item.children.length) {
          this.setIsSatelite(item.children);
        }
      });
      return;
    },

    // 懒加载
    async loadNode(node, resolve) {
      console.log(node, "node");
      if (!node.data) {
        const res = await BasicModel.getStyleBatchSateliteList();
        const { info, status } = res.data;
        if (status) {
          this.setIsSatelite(info);
          return resolve(info);
        }
      }

      if (!node.data?.children?.length && node.data.isSatelite) {
        const res = await BasicModel.getCmdList(node.data.id);
        const { info, status } = res.data;
        if (status) {
          return resolve(info);
        }
      }

      if (node.data?.children?.length) {
        return resolve(node.data?.children);
      }

      resolve([])
    },
    /**
     * 初始化tree
     */
    async initTree(tree) {
      this.treeData = cloneDeep(tree);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    /**
     * 点击一级tree的checkbox事件
     */
    handleTreeCheck(data, checked) {
      console.log(data, checked);
      this.$refs.tree.setCheckedKeys([]);
      let keys = [data.id];
      this.$refs.tree.setCheckedKeys(keys);
      /* 根据key获取选中的数据结构, 赋值给subTree */
      this.subTreeData = this.getCheckedTree(this.treeData, keys);
      /* 获取subTreeData叶子节点列表 */
      this.subTreeLeaf = this.getTreeLeafKeys(this.subTreeData, "id");
      // this.$refs.treeResult.setCheckedKeys(this.checkedKeys)
    },
    /**
     * 处理参数选择多选
     */
    handleSubTreeChange(node, check) {
      this.timer && clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        let keys = this.$refs.subTree.getCheckedKeys();
        this.subTreeCheckedSum = this.$refs.subTree.getCheckedKeys(true).length;

        /* 渲染已选参数树 */
        this.selectedSubTreeData = this.getCheckedTree(this.subTreeData, keys);
        this.selectedSubTreeLeaf = this.getTreeLeafKeys(
          this.selectedSubTreeData,
          "id"
        );
        this.selectedSubTreeCheckedSum =
          this.$refs.selectedSubTree.getCheckedKeys(true).length;
        this.$refs.selectedSubTree.setCheckedKeys(
          this.selectedSubTreeCheckedKeys
        );
      }, 100);
    },
    /**
     * 已选参数勾选事件
     */
    handleSelectedSubcheckChange(node, check) {
      this.selectedSubTreeCheckedKeys =
        this.$refs.selectedSubTree.getCheckedKeys(true);
    },
    /**
     * 获取所有选中的叶子节key
     */
    getAllLeafCheckedKeys() {
      return this.selectedSubTreeLeaf;
    },
    /**
     * 获取tree所有叶子节点组成的options
     */
    getAllLeafOptions(tree = []) {
      return this.getTreeLeafKeys(tree, "label").map((e) => {
        return {
          label: e,
          value: e,
        };
      });
    },
    /**
     * 点击右侧选中列表的回调
     */
    checkSelectedChange() {
      this.checkedKeys = this.$refs.treeResult.getCheckedKeys(true);
    },
    /**
     * 获取tree已勾选数据组成的新树
     */
    getCheckedTree(tree, keys) {
      let checkData = [];
      tree.forEach((e) => {
        let tempFather = {};
        if (keys.includes(e.id)) {
          checkData.push(e);
        } else if (e.children?.length) {
          tempFather.children = [];
          e.children.forEach((v) => {
            let tempSon = {};
            if (keys.includes(v.id)) {
              tempFather.children.push(v);
            } else if (v.children?.length) {
              tempSon.children = [];
              v.children.forEach((k) => {
                if (keys.includes(k.id)) {
                  tempSon.children.push(k);
                }
              });
              if (tempSon.children.length) {
                tempSon.id = v.id;
                tempSon.label = v.label;
                tempSon.disabled = v.disabled;
                tempFather.children.push(tempSon);
              }
            }
          });
          if (tempFather.children.length) {
            tempFather.id = e.id;
            tempFather.label = e.label;
            tempFather.disabled = e.disabled;
            checkData.push(tempFather);
          }
        }
      });
      return checkData;
    },
    /**
     * 参数选择树移除已勾选
     */
    removeSubTreeChecked() {
      const keysToBeDeleted = this.$refs.subTree.getCheckedKeys(true);
      const resultKeys = this.$arrayUtil.arrayDiff(
        this.subTreeLeaf,
        keysToBeDeleted
      );
      this.subTreeData = this.getCheckedTree(this.subTreeData, resultKeys);
      this.subTreeCheckedSum = 0;
      this.subTreeLeaf = [...resultKeys];

      this.selectedSubTreeData = [];
      this.selectedSubTreeLeaf = [];
      this.selectedSubTreeCheckedKeys = [];
    },
    removeSubTreeAll() {
      this.subTreeData = [];
      this.subTreeCheckedSum = 0;
      this.subTreeLeaf = [];

      this.selectedSubTreeData = [];
      this.selectedSubTreeLeaf = [];
      this.selectedSubTreeCheckedKeys = [];
    },
    /**
     * 已选参数树移除已勾选
     */
    removeSelectedSubTreeChecked() {
      const keysAll = this.$refs.subTree.getCheckedKeys(true);
      const keysToBeDeleted = this.$refs.selectedSubTree.getCheckedKeys(true);
      const resultKeys = this.$arrayUtil.arrayDiff(keysAll, keysToBeDeleted);
      this.$refs.subTree.setCheckedKeys(resultKeys);
      this.selectedSubTreeCheckedKeys = [];
    },
    removeSelectedSubTreeAll() {
      this.$refs.subTree.setCheckedKeys([]);
      this.selectedSubTreeData = [];
      this.subTreeCheckedSum = 0;
      this.selectedSubTreeCheckedKeys = [];
    },
    /**
     * 获取所有叶子节点组成的key
     */
    getTreeLeafKeys(tree, tag = "id") {
      let leafKeys = [];
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children);
          } else {
            leafKeys.push(e[tag]);
          }
        });
      }
      treeLeafNode(tree);
      return leafKeys;
    },
    /**
     * 遍历树
     */
    traverseTree(tree) {
      function recursion(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            e.disabled = true;
            recursion(e.children);
          }
        });
      }
      recursion(tree);
      return tree;
    },
  },
  computed: {},
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.satellite-select__main-container {
  height: 533px;
  width: 950px;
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
        // width: 226px;  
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
        /deep/.is-checked {
          // background-color: pink;
          > div {
            color: #409eff;
          }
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
