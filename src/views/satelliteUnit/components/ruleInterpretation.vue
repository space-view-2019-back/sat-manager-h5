<template>
  <div v-if="show" class="ruleInterpretation">
    <div class="header">
      <div class="left">
        <img src="@/assets/images/icon/back.svg" width="20px" @click="back" />
        判读规则 - {{ info.unitGroup }} - {{ info.providerName }} - {{ info.device }}
      </div>

      <div class="right">
        <el-input
          placeholder="搜索规则名称/规则参数"
          suffix-icon="el-icon-search"
          v-model="searchText"
          size="small"
        ></el-input>
      </div>
    </div>
    <div class="content">
      <vxe-table
        align="center"
        :expand-config="{
          visibleMethod: expandVisibleMethod,
          iconOpen: ' ',
          iconClose: ' ',
          expandAll: true,
        }"
        :data="info.list"
        :height="height"
        ref="xTable"
        :scroll-y="{ enabled: true }"
      >
        <vxe-column title="序号" type="seq" width="60">
          <template #default="{ row }">
            <i
              class="el-icon-arrow-right"
              style="cursor: pointer"
              @click="showExpand(row)"
            ></i>
          </template>
        </vxe-column>
        <vxe-column type="expand" title="规则分类">
          <template #default="{ rowIndex }">
            <div style="text-align: left">
              <b>{{ info.list[rowIndex].name }}</b>
            </div>
          </template>
          <template #content="{ row }">
            <div class="expand-wrapper-table">
              <vxe-table align="center" :data="row.list" @cell-click="cellClick">
                <vxe-column type="seq" width="60"></vxe-column>
                <vxe-column title="规则分类">
                  <template #default="{ row }">
                    <el-tag size="small">
                      {{ row.watchMap['101'] ? '参数规则' : '故障预案' }}
                    </el-tag>
                  </template>
                </vxe-column>
                <vxe-column title="规则名称">
                  <template #default="{ row }">
                    <span>
                      {{ getRuleTitle(row) }}
                    </span>
                  </template>
                </vxe-column>
                <vxe-column field="desc" title="规则描述"></vxe-column>
                <vxe-column field="ruleDesc" title="摘要">
                  <template #default="{ row }">
                    <div class="param-info">
                      <div class="item">
                        <span class="title">参数代号：</span>
                        <span>{{ getParamInfo(row, 0) }}</span>
                      </div>
                      <div class="item">
                        <span class="title">参数名称：</span>
                        <span>{{ getParamInfo(row, 1) }}</span>
                      </div>
                    </div>
                  </template>
                </vxe-column>
                <vxe-column title="配置人">
                  <template #default="{ row }">
                    <el-tag size="small">
                      {{ getUserName(row) }}
                    </el-tag>
                  </template>
                </vxe-column>
                <vxe-column field="updateTime" title="更新时间"></vxe-column>
              </vxe-table>
            </div>
          </template>
        </vxe-column>
        <vxe-column field=" " title="规则名称"></vxe-column>
        <vxe-column field=" " title="规则描述"></vxe-column>
        <vxe-column field=" " title="摘要"></vxe-column>
        <vxe-column field=" " title="配置人"></vxe-column>
        <vxe-column field=" " title="更新时间"></vxe-column>
      </vxe-table>
    </div>

    <RuleIDrawer :unitIdOptions="unitIdOptions" />
  </div>
</template>

<script>
import WatchRule from 'api/sat-basic/WatchRuleModel'
import SatelliteUnit from 'api/sat-basic/SatelliteUnit'
import RuleIDrawer from './RuleIDrawer/components/configDrawer/index'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'

import store from 'store/store'

export default {
  props: {
    userList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      show: false,
      direction: 'rtl',
      searchText: '',
      loading: false,
      height: 0,
      input1: '',
      drawer: false,
      unitIdOptions: [],
      info: { list: [] },
      tableData: { list: [] },
    }
  },
  components: {
    RuleIDrawer,
  },
  watch: {
    searchText() {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.search(this.searchText)
      }, 200)
    },
  },
  methods: {
    getHeight() {
      const height = document.querySelector('.ruleInterpretation')?.clientHeight
      const searchHeight = document.querySelector(
        '.ruleInterpretation .header'
      )?.clientHeight

      if (!height && !searchHeight) {
        setTimeout(() => {
          this.getHeight()
        }, 20)
      }
      this.height = height - searchHeight
    },
    search(text) {
      const keyWord = text.toUpperCase()
      let list = []
      for (let i = 0; i < this.tableData.list.length; i++) {
        const item = this.tableData.list[i]
        const filterList = item.list.filter((i) => {
          const code = this.getParamInfo(i, 0)
          const name = this.getParamInfo(i, 1)
          if (`${code}${name}`.toUpperCase().includes(keyWord)) {
            return true
          }
          return Object.values(i.watchMap)[0].ruleTitle.toUpperCase().includes(keyWord)
        })
        if (filterList.length) {
          list.push({ name: item.name, list: filterList })
        }
      }
      const { device, providerName, unitGroup } = this.info
      this.info = { device, providerName, unitGroup, list }

      this.$nextTick(() => {
        this.$refs.xTable.setAllRowExpand(true)
      })
    },
    getParamInfo(row, index) {
      const watchMap = Object.values(row.watchMap)[0]
      const titleInfo = JSON.parse(watchMap.titleInfo)
      return titleInfo.paramInfo.split('_')[index]
    },
    /**
     * 获取用户名称
     */
    getUserName(row) {
      const userId = Object.values(row.watchMap)[0].commitUserId
      return this.userList.find((i) => i.value == userId)?.label || '-'
    },
    // 获取关联部件可选列表
    async getUnitQueryList(satelliteId) {
      const res = await SatelliteUnit.getUnitQueryList(satelliteId)
      if (res.data.status) {
        this.unitIdOptions = processTree(res.data.info)
        this.unitIdOptions = cloneDeep(this.unitIdOptions)
      }
      // 加工表格数据
      function processTree(tree) {
        function addParentIds(tree, parentIds = []) {
          for (const node of tree) {
            node.parentIds = [...parentIds, node.id]

            if (node.children && node.children.length > 0) {
              addParentIds(node.children, node.parentIds)
            }
          }
        }
        addParentIds(tree)
        return tree
      }
    },
    handleClose(done) {
      done()
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      let packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!packageNameBParamsMap) {
        this.$message.warning('当前卫星没有参数，请选择其他卫星')
        store.commit('faultManagement/SET_PACKAGE_NAME_TREE', [])
        return
      }
      let packageNameTree = []
      let packageIdNameMaps = {}
      Object.keys(packageNameBParamsMap)?.forEach((e) => {
        let newItem = {
          label: e,
          value: e,
          children: [],
        }
        newItem.children = packageNameBParamsMap[e].map((e) => {
          packageIdNameMaps[e.id] = `${e.paraCode}-${e.paraName}`
          return {
            label: `${e.paraCode}-${e.paraName}`,
            value: `${e.paraCode}*${e.id}*${e.procDesc}`,
          }
        })
        packageNameTree.push(newItem)
      })
      store.commit(
        'faultManagement/SET_PACKAGE_ID_NAME_MAPS',
        Object.freeze(packageIdNameMaps)
      )
      store.commit(
        'faultManagement/SET_PACKAGE_NAME_TREE',
        Object.freeze(packageNameTree)
      )
    },
    async cellClick({ row }) {
      this.loading = true
      await this.getUnitQueryList(row.satelliteId)
      await this.getParamOptions(row.satelliteId)
      const watchMap = cloneDeep(row.watchMap)
      const promiseList = []
      const preJudge = Object.values(watchMap)[0]
      Object.values(watchMap).forEach((item) => {
        if (item.failHandleConfig) {
          item.failHandleConfig = JSON.parse(item.failHandleConfig)
        }
        if (item.successHandleConfig) {
          item.successHandleConfig = JSON.parse(item.successHandleConfig)
        }
        if (item.formula) {
          promiseList.push(
            WatchRule.analysisExp({
              exp: item.formula,
              satelliteId: item.satelliteId,
            })
          )
        }
      })
      const promise = await Promise.all(promiseList)
      let isAllValid = promise.every((e, index) => {
        Object.values(watchMap)[index]['formulaInfo'] = e.data?.info
        return e.data.status
      })
      /* 只有所有的公式转JSON成功之后，才进行后续操作 */
      if (!isAllValid) {
        this.$toastUtil.showErrorMessage('存在转换失败的公式，请重试！')
        this.$set(row, 'loading', false)
        return
      }
      if (preJudge.formulaResult) {
        preJudge.handleConfig = preJudge.successHandleConfig
      } else {
        preJudge.handleConfig = preJudge.failHandleConfig
      }
      if (!preJudge.handleConfig) {
        this.$message.error('规则配置参数不存在！')
        this.loading = false
        return
      }
      preJudge.verifyList = row.applyCache.verifyList.map((e) => e.userId)
      preJudge.applyList = row.applyCache.applyList.map((e) => e.userId)
      const applyStatus = row.applyCache.applyStatus
      if (applyStatus === 1 || applyStatus === 3) {
        store.commit('faultManagement/SET_READONLY', true)
      } else {
        store.commit('faultManagement/SET_READONLY', false)
      }

      store.dispatch('faultManagement/initData')
      store.commit('faultManagement/SET_FLOW_MAIN_DATA', watchMap)
      this.$EventBus.$emit('showApplication', true)
    },
    getRuleTitle(row) {
      return Object.values(row.watchMap)[0].ruleTitle
    },
    async showExpand(row) {
      await this.$refs.xTable.toggleRowExpand(row)
    },
    back() {
      this.show = false
    },
    handleClose(done) {
      done()
    },
    expandVisibleMethod({ row }) {
      if (row.sex === '1') {
        return false
      }
      return true
    },
  },
  mounted() {
    this.$EventBus.$on('showRuleInterpretation', (data) => {
      this.getHeight()
      data['list'] = Object.keys(data.table).map((key) => {
        return {
          name: key,
          list: data.table[key],
        }
      })

      this.info = data
      this.tableData = data
      this.show = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showRuleInterpretation')
  },
  computed: {
    ...mapState({
      satIdPackageNameBParamsMaps: (state) =>
        state.faultManagement.satIdPackageNameBParamsMaps,
    }),
  },
}
</script>

<style lang="scss" scoped>
.ruleInterpretation {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  background-color: #fff;
  z-index: 999;

  .header {
    padding: 10px 20px;
    display: flex;
    align-content: center;
    justify-content: space-between;
    .left {
      display: flex;
      align-content: center;
      line-height: 30px;
    }
    img {
      margin-right: 10px;
      cursor: pointer;
    }
  }

  :deep(.vxe-table--expanded) {
    display: none;
  }
  :deep(.vxe-table--expand-label) {
    margin-left: 0;
    padding-left: 0;
  }
  :deep(.expand-wrapper-table) {
    .vxe-table {
      .vxe-table--header-wrapper {
        display: none;
      }
      .vxe-body--column {
        background: none !important;
        background-color: #f5f7fa !important;
        border-bottom: 1px solid #edeff3;
      }
    }
  }

  :deep(.param-info) {
    .item {
      display: flex;
      padding: 0 30px;
      span {
        text-align: left;
        width: 50%;
      }
      .title {
        text-align: right;
      }
    }
  }

  :deep(.el-drawer__wrapper) {
    // position: absolute;
    // top: 0;
    // right: 0;

    .drawer-herder {
      padding-bottom: 10px;
      display: flex;
      align-items: center;
      border-bottom: 1px solid #edeff3;
    }
  }
  :deep(.drawer-img) {
    width: 20px;
    flex: none;
    cursor: pointer;
    margin-right: 10px;
  }
}
</style>
