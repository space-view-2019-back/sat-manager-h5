<template>
  <el-dialog title="分组管理" :visible.sync="dialogVisible" width="60%">
    <div class="swapper">
      <div div class="item">
        <div class="select">
          <el-select
            v-model="currentGrouping"
            filterable
            allow-create
            default-first-option
            placeholder="请选择分组"
            @change="groupingChange"
          >
            <el-option
              v-for="item in groupingData"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
          <el-button type="text" @click="addQuery">添加参数</el-button>
        </div>

        <!-- 节点过滤 -->
        <div class="tree">
          <GroupingTree
            title="参数"
            name="指令"
            :rightHide="true"
            checkBoxText="遥测参数"
            lazyLoadingApi="getComParamTree"
            tabName="指令"
            ref="TelemeterTree"
          />
        </div>
      </div>
      <div div class="item" v-for="(item, index) in groupingData" :key="index">
        <div class="item-top">
          <EditText :text="item.label" @change="setOptions($event, item)" />
          <div class="btns">
            <el-button
              type="text"
              @click="setTreeData(`tree-${index}`, item.data, index)"
            >
              移除
            </el-button>
            <el-button type="text" @click="remove(index)">清空</el-button>
            <span class="check">0 / 13</span>
          </div>
        </div>
        <div class="tree">
          <el-tree
            show-checkbox
            default-expand-all
            :data="item.data"
            :props="{
              children: 'children',
              label: 'label',
            }"
            :ref="`tree-${index}`"
            @node-click="handleNodeClick"
          />
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="showGroupingList">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import EditText from 'components/EditText'
import GroupingTree from './GroupingTree.vue'
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    selected: {
      type: Object,
      default: () => {
        return {
          className: '数据查询',
          name: '参数关联',
          isInOrbit: false,
        }
      },
    },
    localStorageKey: {
      type: Object,
      default: () => ({}),
    },
  },
  created() {},
  data() {
    return {
      dialogVisible: false,
      currentGrouping: '',
      groupingData: [],
      value: [],
      filterText: '',
      data: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      currentGroupingName: '',
    }
  },
  methods: {
    remove(index) {
      this.groupingData[index].data = []
      this.groupingData[index].checkNodes = []
      this.groupingData[index].checkedKeys = []
      this.saveOptions()
    },
    // 显示分组
    showGroupingList() {
      this.$EventBus.$emit('onShowGroupingList')
      this.dialogVisible = false
    },
    // 选择分组
    groupingChange() {
      this.$refs.TelemeterTree.setCheckedKeys([])
      const currentGrouping = this.groupingData.find(
        (e) => e.value === this.currentGrouping
      )
      // 获取所有的子节点
      const nodeKeyAll = []
      const getNode = (data) => {
        if (Array.isArray(data)) {
          data.forEach((item) => {
            if (item.children?.length) {
              getNode(item.children)
            } else {
              nodeKeyAll.push(item.id)
            }
          })
        }
      }
      getNode(currentGrouping.data)
      const checkNode = this.$refs.TelemeterTree.getCheckedKeys(true)
      this.$refs.TelemeterTree.setCheckedKeys([...new Set([...nodeKeyAll, ...checkNode])])
    },
    // 修改
    setTreeData(refName, tree, index) {
      const checkKey = this.$refs[refName][0].getCheckedNodes().map((node) => node.id)

      const getTree = (data) => {
        if (!Array.isArray(data)) return
        let newData = []
        data.forEach((item) => {
          if (!checkKey.includes(item.id)) {
            // 判断子级别是否有未选
            if (item.children?.length) {
              const node = { ...item, children: getTree(item.children) }
              newData.push(node)
            } else {
              newData.push(item)
            }
          }
        })
        return newData
      }

      const newTree = getTree(tree)
      this.groupingData[index].data = newTree
      this.saveOptions()
    },
    setOptions(value, data) {
      data.label = value
      data.value = value
    },
    // 添加数据
    addQuery() {
      if (!this.currentGrouping) {
        this.$toastUtil.showMessage('请选择分组!', 'warning')
        return
      }
      const checkData = this.$refs.TelemeterTree.getCheckData()
      const nodes = this.$refs.TelemeterTree.getCheckedNodes()
      const checkedKeys = this.$refs.TelemeterTree.getCheckedKeys(true)
      // 没有这个分组则添加
      if (!this.groupingData.find((n) => n.value === this.currentGrouping)) {
        this.groupingData.push({
          value: this.currentGrouping,
          label: this.currentGrouping,
          data: checkData,
          checkedKeys,
          checkNodes: nodes,
        })
      } else {
        this.groupingData.forEach((item) => {
          if (item.value === this.currentGrouping) {
            item.data = checkData
            item.checkedKeys = checkedKeys
            item.checkNodes = nodes
          }
        })
      }

      this.groupingData = [...this.groupingData]
      this.saveOptions()
      this.$toastUtil.showMessage('添加成功!', 'success')
    },
    // 保存数据
    saveOptions() {
      localStorage.setItem(
        this.localStorageKey.groupingData,
        JSON.stringify(this.groupingData)
      )
    },
    handleNodeClick(data) {
      console.log(data)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.label.indexOf(value) !== -1
    },
  },
  watch: {
    visible() {
      this.dialogVisible = this.visible
      if (this.visible) {
        const defaultData = [
          {
            value: '分组1',
            label: '分组1',
            data: [],
          },
        ]
        this.groupingData = JSON.parse(
          localStorage.getItem(this.localStorageKey.groupingData) || '[]'
        )
        if (!this.groupingData.length) {
          this.groupingData = defaultData
        }
      }
    },
    dialogVisible() {
      this.$emit('update:visible', this.dialogVisible)
    },
    filterText(val) {
      this.$refs.tree.filter(val)
    },
  },
  components: {
    EditText,
    GroupingTree,
  },
}
</script>

<style scoped lang="scss">
::v-deep(.el-dialog__body) {
  padding-top: 0;
  padding-bottom: 0;
}

.swapper {
  display: flex;
  flex-wrap: wrap;
  height: 600px;
  overflow-y: auto;
  border: 1px solid #ebeced;
  border-radius: 6px;

  .item {
    padding: 8px 12px;
    width: 33.3333%;
    height: 630px;
    border: 1px solid #ebeced;
    border-radius: 6px;
    box-sizing: border-box;

    .item-top {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .check {
        color: #b7b7b7;
        margin-left: 10px;
      }
    }

    ::v-deep(.satellite-select__main-container) {
      padding-left: 0;

      .el-table-scroll {
        width: 15.125rem;
      }
    }

    .tree {
      margin-top: 10px;
    }

    .edit {
      display: inline-block;
      padding: 0 3px;
      cursor: pointer;
      border-radius: 4px;
      border: 1px solid #b7b7b7;
    }
  }

  .tree {
    width: 100%;
    height: 530px;
    overflow: scroll;
  }

  .select {
    display: flex;
    margin-bottom: 10px;

    button {
      margin: 0 10px;
    }
  }
}
</style>
