<template>
  <div class="main-container">
    <el-tabs
      v-model="selectedPackageName"
      v-loading="loading"
      style="height: 100%; overflow-y: scroll"
      tab-position="left"
    >
      <el-tab-pane
        v-for="pkgName in packageNameBParamsMap.packages"
        :key="pkgName"
        :label="pkgName"
        :name="pkgName"
      >
        <div v-if="pkgName === selectedPackageName">
          <el-input
            clearable
            size="small"
            v-model="selectSearchCondition"
            placeholder="请输入参数代号/名称"
            prefix-icon="el-icon-search"
          />

          <el-table
            ref="paramTable"
            :data="getParams(pkgName)"
            :height="560"
            fit
            size="mini"
            @select="onParamSelect"
            @select-all="onParamSelectAll"
          >
            <el-table-column type="selection" width="55" />
            <el-table-column label="参数代号" prop="paraCode" width="80" />
            <el-table-column
              label="参数名称"
              prop="paraName"
              show-overflow-tooltip
              width="240"
            />
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <div>
      <!-- 搜索框 -->
      <el-form :inline="true">
        <el-form-item label="已选择参数">
          <el-input
            v-model="selectedSearchCondition"
            placeholder="请输入参数代号/名称"
            prefix-icon="el-icon-search"
            size="small"
          />
        </el-form-item>
      </el-form>

      <!-- Tree -->
      <el-tree
        node-key="id"
        ref="selectedParamTree"
        :data="selectedParamsTree"
        :filter-node-method="filterNode"
        :props="{ children: 'children', label: 'label' }"
        show-checkbox
        default-expand-all
        highlight-current
      />

      <!-- 移除、清空 -->
      <div>
        <el-button size="small" type="primary" @click="removeSelectedParams">
          移除
        </el-button>
        <el-button size="small" type="primary" @click="emptySelectedParams">
          清空
        </el-button>
        <slot name="btn"></slot>
      </div>
    </div>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import { uniqBy } from 'lodash'

export default {
  props: ['satellite', 'ParamSelectRowIndex', 'ParamSelectRowData'],
  data() {
    return {
      loading: false,
      satIdPackageNameBParamsMaps: null,
      packageNameBParamsMap: {},
      selectedPackageName: '',
      pkgCodePkgNameMap: {}, // key-pkgCode,value-packageName的Map
      selectedParams: [],
      selectedParamsTree: [],
      selectSearchCondition: '',
      selectedSearchCondition: '',
    }
  },
  methods: {
    /**
     * 父组件传递下来的索引
     */
    getParamSelectRowIndex() {
      return this.ParamSelectRowIndex
    },
    /**
     * 组件显示时触发此事件
     */
    async onParamSelectVisible() {
      /* 组件显示时,勾选已选择的参数 */
      this.recheckParamTableCheckbox()
    },
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      let res = await UserModel.queryAuthedParamGroup(this.satellite.id, true)
      this.satIdPackageNameBParamsMaps = res.data.info
    },
    /**
     * 参数包全选触发事件
     */
    onParamSelectAll(selection) {
      /* 先从已选参数中找到当前包的已选参数，全部剔除 */
      let pkgNodeIndex = this.selectedParamsTree.findIndex(
        (e) => e.label === this.selectedPackageName
      )
      if (pkgNodeIndex > -1) {
        this.selectedParamsTree.splice(pkgNodeIndex, 1)
        this.refreshSelectedParams()
      }

      /* 若是全选，则全部勾选 */
      if (selection.length) {
        selection.forEach((row) => {
          this.onParamSelect(selection, row)
        })
      }
    },
    /**
     * 参数选择变更触发事件
     */
    onParamSelect(selection, row) {
      /* 判断勾选还是取消勾选 */
      let selected = !!selection.length && selection.includes(row)

      if (selected) {
        /* 如果是勾选参数 */
        /* 判断tree中是否已存在参数对应pkg */
        let pkgCode = row.paraCode.substr(0, 2)
        let pkgNodeIndex = this.selectedParamsTree.findIndex((node) => {
          return node.label.includes(pkgCode)
        })
        if (pkgNodeIndex !== -1) {
          /* 如果存在则获取pkgNode,并添加新paramNode */
          this.selectedParamsTree[pkgNodeIndex].children.push({
            id: row.id,
            label: `${row.paraCode}_${row.paraName}`,
            paraName: row.paraName,
            procId: row.procId,
            procDesc: row.procDesc,
            paraCode: row.paraCode,
          })
        } else {
          /* 如果不存在则创建pkgNode,并添加新paramNode */
          let pkgName = this.pkgCodePkgNameMap[pkgCode]
          this.selectedParamsTree.push({
            id: pkgName,
            label: pkgName,
            children: [
              {
                id: row.id,
                label: `${row.paraCode}_${row.paraName}`,
                paraName: row.paraName,
                procId: row.procId,
                procDesc: row.procDesc,
                paraCode: row.paraCode,
              },
            ],
          })
        }
      } else {
        /* 如果是取消勾选参数 */
        /* 找到对应的pkgNode */
        let pkgCode = row.paraCode.substr(0, 2)
        let pkgNodeIndex = this.selectedParamsTree.findIndex((node) => {
          return node.label.includes(pkgCode)
        })
        let pkgNode = this.selectedParamsTree[pkgNodeIndex]
        let paramNodes = pkgNode.children
        /* 如果当前取消勾选参数为最后一个参数 */
        if (paramNodes.length === 1) {
          // 直接删除整个pkgNode
          this.selectedParamsTree.splice(pkgNodeIndex, 1)
        } else {
          // 删除对应的paramNode
          let paramNodeIndex = paramNodes.findIndex((paramNode) => {
            return paramNode.id === row.id
          })
          paramNodes.splice(paramNodeIndex, 1)
        }
      }

      if (this.selectSearchCondition) {
        setTimeout(() => {
          let selectedParamIds = this.selectedParams.map((param) => param.id)
          this.getParams(this.pkgName).forEach((row) => {
            if (selectedParamIds.includes(row.id)) {
              this.$refs.paramTable[0].toggleRowSelection(row, true)
            }
          })
        }, 100)
      }

      /* 获取已选参数id */
      this.refreshSelectedParams()
    },
    /**
     * 移除已选参数
     */
    removeSelectedParams() {
      let checkedNodes = this.$refs.selectedParamTree.getCheckedNodes(true, true)

      /* 获取被删除的参数id */
      let checkedParamId = checkedNodes.map((node) => {
        return node.id
      })

      /* 将未被移除的参数Nodes组成新的Tree */
      let selectedParamsTree = []
      this.selectedParamsTree.forEach((packageNode) => {
        let paramNodes = []
        packageNode.children.forEach((paramNode) => {
          if (checkedParamId.indexOf(paramNode.id) === -1) {
            paramNodes.push(paramNode)
          }
        })
        if (paramNodes.length) {
          let clonePackageNode = this.$objectUtil.deepClone(packageNode)
          clonePackageNode.children = []
          clonePackageNode.children = clonePackageNode.children.concat(paramNodes)
          selectedParamsTree.push(clonePackageNode)
        }
      })
      this.selectedParamsTree = selectedParamsTree

      /* 删除已选参数ids */
      checkedNodes.forEach((node) => {
        let selectedParamIds = this.selectedParams.map((param) => {
          return param.id
        })
        let index = selectedParamIds.indexOf(node.id)
        if (index !== -1) {
          this.selectedParams.splice(index, 1)
        }
      })

      this.recheckParamTableCheckbox()
    },
    /**
     * 清空已选参数
     */
    emptySelectedParams() {
      this.selectedParamsTree = []
      this.refreshSelectedParams()
      this.recheckParamTableCheckbox()
    },
    /**
     * 根据已选参数勾选paramTable的checkbox
     */
    recheckParamTableCheckbox() {
      if (!this.$refs.paramTable) {
        return
      }
      this.$refs.paramTable[0]?.clearSelection()
      /* 组件显示时,勾选已选择的参数 */
      let selectedParamIds = this.selectedParams.map((param) => param.id)
      this.$nextTick(() => {
        this.packageNameBParamsMap[this.selectedPackageName]?.forEach((row) => {
          if (selectedParamIds.includes(row.id)) {
            this.$refs.paramTable[0].toggleRowSelection(row, true)
          }
        })
      })
    },
    /**
     * 父组件获取子组件当前已选择参数
     */
    getSelectedParams() {
      if (this.ParamSelectRowData) {
        this.ParamSelectRowData.forEach((item) => {
          this.selectedParams.forEach((i) => {
            if (i.id == item.id) {
              i.validInfo = item.validInfo
            }
          })
        })
      }
      return this.$objectUtil.deepClone(this.selectedParams)
    },
    /**
     * 更新当前已选择参数
     */
    refreshSelectedParams() {
      let selectedParams = []
      this.selectedParamsTree.forEach((pkgNode) => {
        selectedParams = selectedParams.concat(
          pkgNode.children.map((paramNode) => {
            return {
              id: paramNode.id,
              paraName: paramNode.paraName,
              procId: paramNode.procId,
              procDesc: paramNode.procDesc,
              paraCode: paramNode.paraCode,
            }
          })
        )
      })
      this.selectedParams = selectedParams
    },
    /**
     * tree 过滤
     */
    filterNode(value, data) {
      return data.label.includes(value)
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      this.packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!this.packageNameBParamsMap) {
        this.$message.warning('您无此卫星参数查询权限！')
        this.packageNameBParamsMap = {}
      }

      /* 构造this.pkgCodePkgNameMap */
      let pkgNameArr = this.packageNameBParamsMap.packages
      this.pkgCodePkgNameMap = {}
      pkgNameArr.forEach((pkgName) => {
        this.pkgCodePkgNameMap[pkgName.substr(0, 2)] = pkgName
      })

      /* 默认选择第一个遥测包,默认选中的第一个遥测包在el-tabs中没有被选中样式，el-popover与el-tabs结合使用产生的bug */
      this.selectedPackageName = pkgNameArr[0]

      /* 切换卫星清空已选择参数 */
      this.selectedParamsTree = []
      this.selectedParams = []
    },
  },
  computed: {
    getParams() {
      return (pkgName) => {
        const condition = this.selectSearchCondition.toUpperCase()
        if (!condition) {
          return this.packageNameBParamsMap[pkgName]
        }
        this.pkgName = pkgName
        let searchResultArr = []
        Object.values(this.packageNameBParamsMap).forEach((e) => {
          let itemResArr = e.filter((v) => {
            return v?.paraCode?.includes(condition) || v?.paraName?.includes(condition)
          })
          if (this.$arrayUtil.isNotEmpty(itemResArr)) {
            searchResultArr.push(...itemResArr)
          }
        })
        return uniqBy(searchResultArr, 'id')
      }
    },
  },
  watch: {
    satellite: {
      immediate: true,
      async handler(newSat, oldSat) {
        if (!newSat || !newSat.id) {
          return
        }
        /* 清空已选参数 */
        this.emptySelectedParams()

        /* 清空搜索框的值 */
        this.selectSearchCondition = ''
        this.selectedSearchCondition = ''

        /* 获取用户可查询参数 */
        this.loading = true
        try {
          await this.queryAuthedParamGroup()
          await this.getParamOptions(newSat.id)
        } finally {
          this.loading = false
        }
      },
    },
    /**
     * 监控Tabs切换，el-tabs中无对应tab切换事件，故监听绑定值来实现
     */
    selectedPackageName(newVal, oldVal) {
      if (this.$refs.paramTable) {
        this.recheckParamTableCheckbox()
      }
    },
    /**
     * 已选参数根据参数名称搜索
     */
    selectedSearchCondition(val) {
      this.$refs.selectedParamTree.filter(val.toUpperCase())
    },
    /**
     * 父组件传递选择参数
     */
    ParamSelectRowData() {
      const init = () => {
        this.selectedParamsTree = []
        this.selectedParams = this.ParamSelectRowData
        if (this.$refs.paramTable) {
          this.recheckParamTableCheckbox()
          /* 获取已选参数id */
          this.onParamSelectAll(this.selectedParams)
        } else {
          setTimeout(() => {
            init()
          }, 100)
        }
      }
      init()
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  height: 600px;
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  padding-bottom: 18px;

  /* 使el-tabs可滚动 */
  ::v-deep .el-tabs__nav-scroll {
    overflow-y: scroll;
  }

  /* 取消el-tabs padding */
  ::v-deep .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  /* 设置elTabsItem字体大小 */
  ::v-deep .el-tabs__item {
    font-size: 12px;
  }

  /* 左侧，遥测包及参数选择 */
  & > div:nth-of-type(1) {
    width: 60%;
    display: flex;
    flex-wrap: nowrap;
    flex-shrink: 0;

    ::v-deep .el-tabs__header {
      width: 35%;
      overflow-y: hidden;
    }

    ::v-deep .el-tabs__content {
      width: 65%;

      .el-input {
        width: 60%;
      }
    }
  }

  /* 右侧，已选 遥测包与参数树 */
  & > div:nth-of-type(2) {
    width: 40% !important;
    border-left: 3px solid #e4e7ed;
    margin-left: 3px;
    padding-left: 5px;

    ::v-deep .el-tree {
      height: 500px;
      overflow-y: scroll;

      .el-tree-node__label,
      .el-form-item__label {
        font-size: 12px;
      }
    }

    & > div:nth-of-type(2) {
      display: flex;
      justify-content: flex-end;
    }
  }

  /* 隐藏查询参数中遥测包选择Tab的翻页箭头 */
  ::v-deep .el-tabs__nav-prev,
  ::v-deep .el-tabs__nav-next {
    display: none;
  }
}
</style>
