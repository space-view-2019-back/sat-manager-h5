<template>
  <div class="param-select__main-container">
    <el-tabs v-model="selectedPackageName" style="height: 100%;overflow-y: scroll" tab-position="left">
      <el-tab-pane v-for="pkgName in Object.keys(packageNameBParamsMap)" :key="pkgName"
                   :label="pkgName" :name="pkgName">
        <div v-if="pkgName===selectedPackageName">
          <p>
            <el-input v-model="searchParam" placeholder="请输入参数名称"
                      prefix-icon="el-icon-search"
                      size="small"/>
          </p>
          <el-table ref="paramTable" v-loading="isLoading"
                    :data="getParams(pkgName)" :height="560" fit size="mini"
                    @select="onParamSelect">
            <el-table-column type="selection" width="55"/>
            <el-table-column label="参数代号" prop="paraCode" width="80"/>
            <el-table-column label="参数名称" prop="paraName" show-overflow-tooltip width="240"/>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <div>
      <!-- 搜索框 -->
      <el-form :inline="true">
        <el-form-item label="已选择参数">
          <el-input v-model="selectParam" placeholder="请输入参数名称"
                    prefix-icon="el-icon-search"
                    size="small"/>
        </el-form-item>
      </el-form>
      <!-- Tree -->
      <el-tree ref="selectedParamTree" :data="selectParamsTree" :filter-node-method="filterNode"
               :props="{ children: 'children', label: 'label' }" default-expand-all highlight-current
               node-key="id"
               show-checkbox/>

      <!-- 移除、清空、确定 -->
      <div>
        <el-button size="small" type="primary" @click="removeSelectedParams">移除</el-button>
        <el-button size="small" type="primary" @click="emptySelectedParams">清空</el-button>
        <slot name="btn"></slot>
      </div>
    </div>
  </div>
</template>

<script>

import pakoUtil from 'utils/pakoUtil'
import UserModel from 'api/sat-user/UserModel'
import { cloneDeep, merge, uniqBy } from 'lodash'
import { Loading } from 'element-ui'

export default {
  props: ['satellite'],
  data () {
    return {
      satIdPackageNameBParamsMaps: null,
      packageNameBParamsMap: {},
      selectedPackageName: '',
      pkgCodePkgNameMap: {}, // key-pkgCode,value-packageName的Map
      selectedParams: [],
      selectParamsTree: [],
      isLoading: false,
      selectParam: null,
      searchParam: null,
      // 卫星管理判读规则获取数据
      selectedSatParams: []
    }
  },
  methods: {
    // 查询用户订阅组信息及其下参数信息
    async getData (satelliteId) {
      const res = await UserModel.queryAllGroup()
      const {
        data: {
          status,
          info
        }
      } = res
      const data = cloneDeep(this.satIdPackageNameBParamsMaps)
      const onj = {}
      if (status) {
        Object.keys(info).forEach(v => {
          const obj = {}
          info[v].forEach(b => {
            if (b.params && b.params.length > 0) {
              obj[b.groupName] = b.params
            }
          })
          onj[v] = obj
        })
        this.satIdPackageNameBParamsMaps = merge(onj, data)
      }
    },
    /**
     * 组件显示时触发此事件
     */
    async onParamSelectVisible () {
      /* 重新赋值 */
      if (!this.satIdPackageNameBParamsMaps) {
        await this.getParamsData(this.satellite.id)
      }
      let temp = this.selectedPackageName
      this.selectedPackageName = ''
      this.selectedPackageName = temp

      /* 组件显示时,勾选已选择的参数 */
      this.recheckParamTableCheckbox()
    },
    async queryAuthedParamGroup () {
      let res = await UserModel.queryAuthedParamGroup()
      this.satIdPackageNameBParamsMaps = JSON.parse(pakoUtil.unzip(res.data.info))
    },
    /**
     * 参数选择变更触发事件
     */
    onParamSelect (selection, row) {
      console.log(row)
      /* 判断勾选还是取消勾选 */
      let selected = !!selection.length && selection.indexOf(row) !== -1

      if (selected) { /* 如果是勾选参数 */
        /* 判断tree中是否已存在参数对应pkg */
        let pkgCode = row.paraCode.substr(0, 2)
        let pkgNodeIndex = this.selectParamsTree.findIndex(node => {
          return node.label.indexOf(pkgCode) !== -1
        })
        if (pkgNodeIndex !== -1) {
          /* 如果存在则获取pkgNode,并添加新paramNode */
          this.selectParamsTree[pkgNodeIndex].children.push({
            id: row.id,
            label: `${row.paraCode}_${row.paraName}`,
            paraName: row.paraName,
            procId: row.procId,
            procDesc: row.procDesc,
            paraCode: row.paraCode
          })
        } else {
          /* 如果不存在则创建pkgNode,并添加新paramNode */
          let pkgName = this.pkgCodePkgNameMap[pkgCode]
          this.selectParamsTree.push({
            id: pkgName,
            label: pkgName,
            children: [{
              id: row.id,
              label: `${row.paraCode}_${row.paraName}`,
              paraName: row.paraName,
              procId: row.procId,
              procDesc: row.procDesc,
              paraCode: row.paraCode
            }]
          })
        }
      } else { /* 如果是取消勾选参数 */
        /* 找到对应的pkgNode */
        let pkgCode = row.paraCode.substr(0, 2)
        let pkgNodeIndex = this.selectParamsTree.findIndex(node => {
          return node.label.indexOf(pkgCode) !== -1
        })
        let pkgNode = this.selectParamsTree[pkgNodeIndex]
        let paramNodes = pkgNode.children
        /* 如果当前取消勾选参数为最后一个参数 */
        if (paramNodes.length === 1) {
          // 直接删除整个pkgNode
          this.selectParamsTree.splice(pkgNodeIndex, 1)
        } else {
          // 删除对应的paramNode
          let paramNodeIndex = paramNodes.findIndex(paramNode => {
            return paramNode.id === row.id
          })
          paramNodes.splice(paramNodeIndex, 1)
        }
      }

      /* 获取已选参数id */
      let selectedParams = []
      this.selectParamsTree.forEach(pkgNode => {
        selectedParams = selectedParams.concat(pkgNode.children.map(paramNode => {
          return {
            id: paramNode.id,
            paraName: paramNode.label
          }
        }))
      })
      let selectedSatParams = []
      this.selectParamsTree.forEach(pkgNode => {
        selectedSatParams = selectedSatParams.concat(pkgNode.children.map(paramNode => {
          return {
            id: paramNode.id,
            paraName: paramNode.paraName,
            procId: paramNode.procId,
            procDesc: paramNode.procDesc,
            paraCode: paramNode.paraCode
          }
        }))
      })
      console.log(selectedSatParams)
      this.selectedSatParams = selectedSatParams
      this.selectedParams = selectedParams
    },
    /**
     * 备选指令输入指令名称查询
     */
    onSearchParaNameChange (e) {
      console.log(e)
    },
    /**
     * 移除已选参数
     */
    removeSelectedParams () {
      let checkedNodes = this.$refs.selectedParamTree.getCheckedNodes(true, true)

      /* 获取被删除的参数id */
      let checkedParamId = checkedNodes.map(node => {
        return node.id
      })

      /* 将未被移除的参数Nodes组成新的Tree */
      let selectParamsTree = []
      this.selectParamsTree.forEach((packageNode, packageNodeIndex) => {
        let paramNodes = []
        packageNode.children.forEach(paramNode => {
          if (checkedParamId.indexOf(paramNode.id) === -1) {
            paramNodes.push(paramNode)
          }
        })
        if (paramNodes.length) {
          let clonePackageNode = this.$objectUtil.deepClone(packageNode)
          clonePackageNode.children = []
          clonePackageNode.children = clonePackageNode.children.concat(paramNodes)
          selectParamsTree.push(clonePackageNode)
        }
      })
      this.selectParamsTree = selectParamsTree

      /* 删除已选参数ids */
      checkedNodes.forEach((node) => {
        let selectedParamIds = this.selectedParams.map(param => {
          return param.id
        })
        let index = selectedParamIds.indexOf(node.id)
        if (index !== -1) {
          this.selectedParams.splice(index, 1)
          this.selectedSatParams.splice(index, 1)
        }
      })

      this.recheckParamTableCheckbox()
    },
    /**
     * 清空已选参数
     */
    emptySelectedParams () {
      this.selectedParams = []
      this.selectedSatParams = []
      this.selectParamsTree = []
      this.recheckParamTableCheckbox()
    },
    /**
     * 根据已选参数勾选paramTable的checkbox
     */
    recheckParamTableCheckbox () {
      if (!this.$refs.paramTable) {
        return
      }
      this.$refs.paramTable[0].clearSelection()
      /* 组件显示时,勾选已选择的参数 */
      let selectedParamIds = this.selectedParams.map(param => {
        return param.id
      })
      this.isLoading = true
      this.$nextTick(() => {
        this.packageNameBParamsMap[this.selectedPackageName].forEach(row => {
          if (selectedParamIds.indexOf(row.id) !== -1) {
            this.$refs.paramTable[0].toggleRowSelection(row, true)
          }
        })
      })
      this.isLoading = false
    },
    /**
     * 父组件获取子组件当前已选择参数
     */
    getSelectedParams () {
      return this.$objectUtil.deepClone(this.selectedParams)
    },
    getSelectedSatParams () {
      return cloneDeep(this.selectedSatParams)
    },
    // tree 过滤
    filterNode (value, data) {
      return data.label.indexOf(value) !== -1
    },
    async getParamsData (satId) {
      const loadingInstance = Loading.service({
        target: document.querySelector('.param-select__main-container'),
        text: '数据加载中。。。'
      })
      if (!this.satIdPackageNameBParamsMaps) {
        await this.queryAuthedParamGroup()
      }
      await this.getData(satId)
      this.$nextTick(() => { // 以服务的方式调用的 Loading 需要异步关闭
        loadingInstance.close()
      })
      const data = this.satIdPackageNameBParamsMaps[satId]
      if (!data) {
        this.$message.warning('该卫星暂未配置参数！')
      }
      /* 构造this.packageNameBParamsMap */
      this.packageNameBParamsMap = data || {}

      /* 构造this.pkgCodePkgNameMap */
      let pkgNameArr = Object.keys(this.packageNameBParamsMap)
      this.pkgCodePkgNameMap = {}
      pkgNameArr.forEach(pkgName => {
        this.pkgCodePkgNameMap[pkgName.substr(0, 2)] = pkgName
      })

      /* 默认选择第一个遥测包,默认选中的第一个遥测包在el-tabs中没有被选中样式，el-popover与el-tabs结合使用产生的bug */
      this.selectedPackageName = pkgNameArr[0]
      /* 切换卫星清空已选择参数 */
      this.selectParamsTree = []
      this.selectedParams = []
      this.selectedSatParams = []
    }
  },
  computed: {
    // ...mapState({
    //   satellite: state => state.paramQuery.satellite
    // }),
    getParams () {
      return (pkgName) => {
        // 筛选条件
        const data = this.searchParam
        if (!data || data === '') {
          return this.packageNameBParamsMap[pkgName]
        } else {
          const codeArr = this.packageNameBParamsMap[pkgName].filter(v => v?.paraCode.indexOf(data) !== -1)
          const nameArr = this.packageNameBParamsMap[pkgName].filter(v => v?.paraName.indexOf(data) !== -1)
          return uniqBy([...codeArr, ...nameArr], 'id')
        }
      }
    }
  },
  watch: {
    async satellite (newSat, oldSat) {
      let satId = newSat.id
      if (!satId) {
        return
      }
      await this.getParamsData(satId)
    },
    /**
     * 监控Tabs切换，el-tabs中无对应tab切换事件，故监听绑定值来实现
     */
    selectedPackageName (newVal, oldVal) {
      if (this.$refs.paramTable) {
        this.recheckParamTableCheckbox()
      }
    },
    selectParam (val) {
      this.$refs.selectedParamTree.filter(val)
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.param-select__main-container {
  height: 600px;
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  padding-bottom: 18px;

  .el-tabs__nav-scroll {
    overflow-y: scroll !important;
  }

  /* 左侧，遥测包及参数选择 */
  & > div:nth-of-type(1) {
    width: 60%;
    display: flex;
    flex-wrap: nowrap;
    flex-shrink: 0;

    .el-tabs__header {
      width: 35%;
      overflow-y: hidden;
    }

    .el-tabs__content {
      width: 65%;

      .el-input {
        width: 60%;
      }
    }
  }

  /* 右侧，已选 遥测包与参数树 */
  & > div:nth-of-type(2) {
    width: 40% !important;
    border-left: 3px solid #E4E7ED;
    margin-left: 3px;
    padding-left: 5px;

    .el-tree {
      height: 500px;
      overflow-y: scroll;

      .el-tree-node__label, .el-form-item__label {
        font-size: 12px;
      }
    }

    & > div:nth-of-type(2) {
      display: flex;
      justify-content: flex-end;
    }
  }

  /* 隐藏查询参数中遥测包选择Tab的翻页箭头 */
  .el-tabs__nav-prev, .el-tabs__nav-next {
    display: none;
  }
}

</style>
