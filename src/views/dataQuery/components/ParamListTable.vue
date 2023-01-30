<template>
  <div :class="{ showTable: paramListVisible }" class="table param-table">
    <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      height="240"
      align="center"
      @selection-change="handleSelectionChange"
    >
      <el-table-column width="55">
        <template slot="header" slot-scope="scope">
          <el-checkbox
            v-model="isCheckedAll"
            @change="showParamAll"
            :indeterminate="isIndeterminate"
          ></el-checkbox>
        </template>
        <template slot-scope="scope">
          <el-checkbox
            v-model="scope.row.isShow"
            :indeterminate="scope.row.isIndeterminate"
            @change="showParam(scope.row)"
          ></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column label="颜色" width="120">
        <template slot-scope="scope">
          <input
            type="color"
            name="bgColor"
            :value="scope.row.color"
            @change="colorChange($event, scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        prop="satelliteName"
        label="星座卫星"
      ></el-table-column>
      <el-table-column prop="value" label="参数代号"></el-table-column>
      <el-table-column prop="label" label="参数名称"></el-table-column>
      <el-table-column prop="targetValue" label="当前值" width="120"></el-table-column>
      <el-table-column prop="name" label="单位" width="120"></el-table-column>
      <el-table-column prop="name" label="参数分组">
        <template slot-scope="scope">
          <el-select
            v-model="scope.row.grouping"
            multiple
            placeholder="请选择分组"
            @change="setGrouping(scope.row)"
            collapse-tags
          >
            <el-option
              v-for="item in groupingOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { echartsDefaultColor } from 'utils/colorUtil'
import arrayUtil from 'utils/arrayUtil'
import { mapState } from 'vuex'

export default {
  props: {
    paramListVisible: Boolean,
  },
  data() {
    return {
      tableData: [],
      groupingOptions: [],
      isCheckedAll: false,
      isIndeterminate: false,
      treeQueryArr: [],
    }
  },
  methods: {
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    // 颜色选择
    colorChange(e, row) {
      const color = e.target.value
      row.color = color
      const paramListConfig = JSON.parse(localStorage.getItem('paramListConfig')) || []
      const param = paramListConfig.find((item) => item.id === row.id)
      if (param) {
        param.color = color
      } else {
        paramListConfig.push({ id: row.id, color })
      }
      // 缓存颜色
      this.save(paramListConfig)
    },
    setCheckedAll() {
      const checkedCount = this.tableData
        .map((item) => item.isShow)
        .filter((item) => item).length
      this.isCheckedAll = checkedCount === this.tableData.length
      this.isIndeterminate = checkedCount > 0 && !this.isCheckedAll
    },
    // 参数显示|隐藏
    showParam(row) {
      this.setCheckedAll()
      this.tableData.some((item) => item.isShow)
      const paramListConfig = JSON.parse(localStorage.getItem('paramListConfig') || '[]')
      const chartGroupList = JSON.parse(localStorage.getItem('groupingData') || '[]')
      const param = paramListConfig.find((item) => item.id === row.id)
      if (param) {
        param.isShow = row.isShow
      } else {
        paramListConfig.push({ id: row.id, isShow: row.isShow })
      }
      
      this.save(paramListConfig)
      chartGroupList.forEach(item => {
        item.checkNodes.forEach(node => {
          if (row.id === node.id) {
            node.isShow = row.isShow
          }
        })
      })
      localStorage.setItem('groupingData', JSON.stringify(chartGroupList))
      if (!this.showChart) {
        this.init({ checkTreeNode: this.checkNodes })
      }
    },
    showParamAll() {
      this.isIndeterminate = false
      const paramListConfig = JSON.parse(localStorage.getItem('paramListConfig') || '[]')
      this.tableData.forEach((item) => {
        item.isShow = this.isCheckedAll
        const param = paramListConfig.find((n) => n.id === item.id)
        if (param) {
          param.isShow = item.isShow
        } else {
          paramListConfig.push({ id: item.id, isShow: item.isShow })
        }
      })
      this.save(paramListConfig)
    },
    save(data) {
      localStorage.setItem('paramListConfig', JSON.stringify(data))
      this.$EventBus.$emit('onEchartsReset')
    },
    // 获取节点树上的node
    getNodes(tree) {
      const checkTreeNode = []
      function treeLeafNode(tree) {
        tree.forEach((e) => {
          if (e.children && e.children.length) {
            treeLeafNode(e.children)
          } else {
            e.id.indexOf('PAR_') > -1 && checkTreeNode.push(e)
          }
        })
      }
      treeLeafNode(tree)
      return checkTreeNode
    },
    getGrouping() {},

    // 生成数据
    setGrouping(row) {
      const groupingData = JSON.parse(localStorage.getItem('groupingData') || '[]')
      groupingData.forEach((item) => {
        // 对应缓存数据中没有则增加
        if (row.grouping?.includes(item.value) && !item.checkedKeys?.includes(row.id)) {
          const keys = [...(item.checkedKeys || []), row.id]
          const checkData = this.getCheckedTree(this.treeQueryArr, keys)
          const nodes = this.getSelectedNodes(checkData, keys)

          // if (Array.isArray(item.checkNodes)) {
          //   nodes.forEach(node => {
          //     item.checkNodes.forEach(item => {
          //       if (item.id === node.id) {
          //         node.isShow = item.isShow
          //       }
          //     })
          //   })
          // }
          item.checkedKeys = keys
          item.data = checkData
          item.checkNodes = nodes
        }

        // 缓存中有标记，本次被取消
        if (item.checkedKeys?.includes(row.id) && !row.grouping?.includes(item.value)) {
          const keys = item.checkedKeys.filter((k) => k !== row.id)
          const checkData = this.getCheckedTree(this.treeQueryArr, keys)
          const nodes = this.getSelectedNodes(checkData, keys)

          item.checkedKeys = keys
          item.data = checkData
          item.checkNodes = nodes
        }
      })

      localStorage.setItem('groupingData', JSON.stringify(groupingData))
      this.$EventBus.$emit('onShowGroupingList')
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
     * 获取指令
     */
    getSelectedNodes(tree, keys) {
      let leafKeys = []
      function treeLeafNode(tree) {
        tree.forEach((item) => {
          if (item.children && item.children.length) {
            treeLeafNode(item.children)
          } else {
            keys.includes(item.id) && leafKeys.push(item)
          }
        })
      }
      treeLeafNode(tree)
      return leafKeys
    },

    // 初始化
    init(search) {
      const dataArr = []
      let colorIndex = 0
      const paramListConfig = JSON.parse(localStorage.getItem('paramListConfig') || '[]')
      const groupingData = JSON.parse(localStorage.getItem('groupingData') || '[]')
      const grouping = []
      this.groupingOptions = []
      groupingData.forEach((item) => {
        const obj = {
          name: item.value,
          data: this.getNodes(item.data).map((item) => item.id),
        }
        this.groupingOptions.push({ label: item.value, value: item.value })
        grouping.push(obj)
      })
      search.checkTreeNode.forEach((node) => {
        if (colorIndex > 8) {
          colorIndex = 0
        }
        const config = paramListConfig.find((item) => item.id === node.id) || {}
        const color = config.color || echartsDefaultColor[colorIndex]

        // 曲线查询
        let isShow = config.isShow === false ? false : true
        let isIndeterminate = false
        if (!this.showChart && isShow) {
          // 判断每个分组中是否都打开
          groupingData.forEach((item) => {
            item.checkNodes.forEach((checkNode) => {
              if (checkNode.id === node.id) {
                // 是否一直是勾选
                if (isShow) {
                  isShow = checkNode.isShow === false ? false : true
                }
                // 是否一次都未勾选
                if (!isIndeterminate) {
                  isIndeterminate = checkNode.isShow === false ? false : true
                }
              }
            })
          })
          if (isShow) {
            isIndeterminate = false
          }
        }

        const param = {
          value: node.value,
          label: node.label.split('_')[1],
          satelliteName: node.satelliteName,
          color,
          id: node.id,
          isShow,
          isIndeterminate,
          tagName: node.tagName,
          targetValue: 0,
          grouping: grouping
            .map((item) => {
              if (item.data.includes(node.id)) {
                return item.name
              }
            })
            .filter((name) => name),
        }
        dataArr.push(param)
        colorIndex = colorIndex + 1
      })

      // 数据跑排序
      dataArr.sort((a, b) => a.tagName.localeCompare(b.tagName, 'zh'))
      this.tableData = dataArr
      // 把对象抛出去
      this.$EventBus.$emit('onParamListTable', this.tableData)
      this.setCheckedAll()
    },
    paramListTableSave() {
      const paramListConfig = JSON.parse(localStorage.getItem('paramListConfig') || '[]')
      this.tableData.forEach((item) => {
        const param = paramListConfig.find((param) => param.id === item.id)
        if (param) {
          param.isShow = item.isShow
        } else {
          paramListConfig.push({ id: item.id, isShow: item.isShow })
        }
      })
      this.setCheckedAll()
      this.save(paramListConfig)
    },
  },
  created() {
    // 曲线查询的参数
    this.$EventBus.$on('onParamChartQuery', (search) => {
      this.search = search
      this.init(search)
    })

    // 曲线查询的树形结构
    this.$EventBus.$on('onQueryTree', (queryTree) => {
      this.treeQueryArr = queryTree
    })

    // 曲线查询初始化后调用
    this.$EventBus.$on('initGroupingChart', () => {
      this.$EventBus.$emit('onParamListTable', this.tableData)
    })

    // 分组查看
    this.$EventBus.$on('onShowGroupingList', () => {
      const chartGroupList = JSON.parse(localStorage.getItem('groupingData') || '[]')

      const checkNodes = chartGroupList
        .map((item) => item.checkNodes)
        .filter((item) => item)
        .flat()
        .concat(this.search.checkTreeNode)
      this.checkNodes = arrayUtil.duplicateRemoval(checkNodes)
      this.init({ checkTreeNode: this.checkNodes })
    })

    // 列表重绘
    this.$EventBus.$on('onListTablesReset', () => {
      this.init({ checkTreeNode: this.checkNodes })
    })

    // 参数保存
    this.$EventBus.$on('onParamListTableSave', () => {
      this.paramListTableSave()
    })
  },
  computed: {
    ...mapState({
      currentChartsLabel: (state) => state.dataQuery.currentChartsLabel,
      showChart: (state) => state.dataQuery.showChart,
    }),
  },
  watch: {
    currentChartsLabel() {
      const groupingData = JSON.parse(localStorage.getItem('groupingData') || '[]')
      const checkedKeys = groupingData.find(
        (item) => item.value === this.currentChartsLabel
      )?.checkedKeys

      if (!checkedKeys) return

      this.tableData.forEach((item) => {
        if (!checkedKeys.includes(item.id)) {
          item.targetValue = 0
        }
      })
    },
  },
  beforeDestroy() {
    this.$EventBus.$off('onParamChartQuery')
    this.$EventBus.$off('onQueryTree')
    this.$EventBus.$off('onShowGroupingList')
    this.$EventBus.$off('onParamListTableSave')
    this.$EventBus.$off('initGroupingChart')
  },
}
</script>

<style lang="scss" scoped>
.param-table {
  border-top: 1px solid #f0f0f0;
}
.table {
  height: 0;
  transition: all 0.5s;
  overflow: hidden;
}
.showTable {
  height: 250px;
  transition: all 0.5s;
}
</style>
