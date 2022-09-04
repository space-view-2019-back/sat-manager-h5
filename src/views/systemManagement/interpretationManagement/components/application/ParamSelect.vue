<template>
  <div class="main-container">
    <MessageLabel class="message-label">
      <span>已选择参数:&nbsp;</span>
      <span v-show="getParamShow">
        {{ getCurrentParamDetail }}
      </span>
    </MessageLabel>
    <el-tabs
      v-model="selectedPackageName"
      v-loading="loading"
      tab-position="left"
    >
    <!-- style="height: 500px; overflow-y: scroll;" -->
      <el-tab-pane
        v-for="pkgName in getPkgNameArr"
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
            :height="440"
            size="mini"
          >
            <el-table-column label="参数代号" prop="paraCode" width="80" />
            <el-table-column
              label="参数名称"
              prop="paraName"
              show-overflow-tooltip
              width="190"
            />
            <el-table-column label="操作" width="80">
              <template slot-scope="scope">
                <el-button
                  @click="chooseParam(scope.row)"
                  type="primary"
                  plain
                  size="mini"
                >
                  选择
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import MessageLabel from 'components/MessageLabel'
import store from 'store/store'
import { uniqBy, cloneDeep } from 'lodash'

export default {
  components: {
    MessageLabel,
  },
  props: {
    flowMainData: Object,
    packageNameBParamsMap: Object,
    loading: Boolean,
  },
  data() {
    return {
      selectedPackageName: '',
      selectedParams: [],
      selectedParamsTree: [],
      selectSearchCondition: '',
      currentParam: null,
    }
  },
  created() {
    this.loading = true
  },
  methods: {
    chooseParam(row) {
      this.currentParam = row
      let newFlowMainData = {}
      let obj = cloneDeep(Object.values(this.flowMainData)[0])
      obj.typeId = row.id
      if (row.customizedParam) {
        /* 自定义参数，type为111 */
        newFlowMainData['111'] = obj
      } else {
        /* 遥测参数判读规则，type为101 */
        newFlowMainData['101'] = obj
      }
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', newFlowMainData)
    },
  },
  computed: {
    getParams() {
      return (pkgName) => {
        const condition = this.selectSearchCondition.toUpperCase()
        if (!condition) {
          return this.packageNameBParamsMap[pkgName]
        }
        const codeArr = this.packageNameBParamsMap[pkgName].filter((v) =>
          v?.paraCode.includes(condition),
        )
        const nameArr = this.packageNameBParamsMap[pkgName].filter((v) =>
          v?.paraName.includes(condition),
        )
        return uniqBy([...codeArr, ...nameArr], 'id')
      }
    },
    getPkgNameArr() {
      let arr = Object.keys(this.packageNameBParamsMap)
      this.selectedPackageName = arr[0]
      return arr
    },
    getParamShow() {
      let paramId = Object.values(this.flowMainData)[0]['typeId']
      if (!paramId) return
      return Object.values(this.packageNameBParamsMap).find((e) => {
        let res = e.find((item) => {
          return item.id === paramId
        })
        if (res) {
          this.currentParam = res
          store.commit('flowManagement/SET_CURRENT_PARAM', res)
          return true
        }
      })
    },
    getCurrentParamDetail() {
      if (this.currentParam) {
        return `${this.currentParam['paraCode']} - ${this.currentParam['paraName']}`
      }
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  width: 100%;
  padding-bottom: 18px;
  .message-label {
    margin-bottom: 4px;
    font-size: 14px;
    height: 30px;
    line-height: 30px;
    color: #444;
  }
  .el-tabs {
    height: 480px;
  }
  /deep/ .el-tabs__nav-scroll {
    overflow-y: scroll;
  }
  /deep/ .el-tabs__header {
    width: 180px !important;
  }
  /deep/ .el-tabs__content {
    width: 360px !important;
  }
  /* 取消el-tabs padding */
  /deep/ .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  /* 设置elTabsItem字体大小 */
  /deep/ .el-tabs__item {
    font-size: 12px;
  }

  /* 隐藏查询参数中遥测包选择Tab的翻页箭头 */
  /deep/ .el-tabs__nav-prev,
  /deep/ .el-tabs__nav-next {
    display: none;
  }
}
</style>
