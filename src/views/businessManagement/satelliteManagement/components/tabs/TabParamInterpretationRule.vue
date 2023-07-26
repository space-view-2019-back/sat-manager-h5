<template>
  <div class="param-interpretation-rule" v-show="visible">
    <div class="demand-put">
      <div class="put-item">
        <el-input
          size="small"
          v-model="queryCondition.name"
          placeholder="请输入参数名"
          style="width: 200px"
        />
        <el-input
          size="small"
          v-model="queryCondition.code"
          placeholder="请输入参数代号"
          style="width: 200px"
        />
        <el-button size="small" type="primary" @click="searchCondition">搜索</el-button>
        <el-button size="small" @click="resetTable">重置</el-button>
        <el-button size="small" @click="openVisible">新增</el-button>
      </div>
    </div>
    <ux-grid
      ref="plxTable"
      :data="tableData.slice((currentPage - 1) * 10, currentPage * 10)"
      :edit-config="{ trigger: 'click', mode: 'cell' }"
      :highlightCurrentRow="false"
      :tree-config="{ children: 'associateRules' }"
      border
      height="390"
      keep-source
      row-id="id"
      v-loading="tableLoading"
      show-overflow
      show-header-overflow
      style="width: 100%"
    >
      <ux-table-column fixed="left" type="index" title="序号" width="80" align="center">
        <template v-slot="{ row, rowIndex }">
          <span>{{ row.hasChild ? '' : rowIndex }}</span>
        </template>
      </ux-table-column>
      <ux-table-column
        fixed="left"
        field="paraName"
        min-width="140"
        title="参数名"
        tree-node
        align="center"
      />
      <ux-table-column field="paraCode" min-width="80" title="参数代号" align="center" />
      <ux-table-column
        edit-render
        field="ruleType"
        title="判读规则"
        width="120"
        align="center"
      >
        <template v-slot:edit="scope">
          <el-select v-model="scope.row.ruleType" @change="changeType(scope.row)">
            <el-option
              v-for="item in typeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </template>
        <template v-slot="{ row }">{{ getLabel(row.ruleType) }}</template>
      </ux-table-column>
      <ux-table-column
        edit-render
        field="ruleDesc"
        min-width="200"
        title="判读描述"
        align="center"
      >
        <template v-slot:edit="scope">
          <template v-if="scope.row.procId === 77">
            <el-select
              v-model="scope.row.ruleDesc"
              :multiple="scope.row.ruleType === 2 || scope.row.ruleType === 3"
            >
              <el-option
                v-for="item in paramProcDesc(scope.row)"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </template>
          <template v-else>
            <el-input v-model="scope.row.ruleDesc" />
          </template>
        </template>
        <template v-slot="{ row }">
          {{ getParamProcDescLabel(row) }}
        </template>
      </ux-table-column>
      <ux-table-column
        edit-render
        field="errorRange"
        min-width="160"
        title="允许最小偏差范围"
        align="center"
      >
        <template v-slot:edit="scope">
          <el-input v-model="scope.row.errorRange"></el-input>
        </template>
      </ux-table-column>
      <ux-table-column
        field="isAssociated"
        min-width="120"
        title="是否被关联判读"
        align="center"
      >
        <template v-slot="{ row }">
          <template v-if="row.hasChild">
            <span>未关联</span>
          </template>
          <el-switch
            v-else
            v-model="row.isAssociated"
            active-color="#13ce66"
            inactive-color="#ff4949"
          ></el-switch>
        </template>
      </ux-table-column>
      <ux-table-column field="status" min-width="80" title="是否启用" align="center">
        <template v-slot="{ row }">
          <template v-if="row.hasChild">
            <span>默认</span>
          </template>
          <template v-else>
            <el-switch
              v-model="row.status"
              active-color="#13ce66"
              inactive-color="#ff4949"
            ></el-switch>
          </template>
        </template>
      </ux-table-column>
      <ux-table-column min-width="140" title="关联判读规则" align="center">
        <template v-slot="{ row }">
          <template v-if="row.isAssociated">
            <el-button @click="addAssociated(row)">新增关联</el-button>
          </template>
          <template v-else-if="row.hasChild">
            <el-button @click="addChildRule(row)">选择关联对象</el-button>
          </template>
          <template v-else>
            <span>未关联</span>
          </template>
        </template>
      </ux-table-column>
      <ux-table-column title="操作" width="180" fixed="right" align="center">
        <template v-slot="{ row, rowIndex }">
          <el-button
            size="small"
            v-if="!row.hasChild"
            :loading="row.loading"
            @click="saveEvent(row, rowIndex)"
          >
            {{ row.loading ? '保存中' : '保存' }}
          </el-button>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="delRoleType(row, rowIndex)"
          >
            <el-button slot="reference" size="small">删除</el-button>
          </el-popconfirm>
        </template>
      </ux-table-column>
    </ux-grid>
    <el-pagination
      :current-page="currentPage"
      :total="total"
      background
      layout="total, prev, pager, next"
      style="margin-top: 15px; text-align: center"
      @current-change="handleCurrentChange"
    ></el-pagination>
    <!-- 配置规则 -->
    <el-dialog :visible.sync="paramVisible" @opened="openParam">
      <div class="visible-param">
        <paramSelect ref="paramSelect" :satellite="formData">
          <template #btn>
            <el-button size="mini" @click="getInfo">配置规则</el-button>
          </template>
        </paramSelect>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import satelliteModel from 'api/sat-basic/SatelliteModel'
import paramSelect from 'components/ParamSelect'
import { cloneDeep, isArray, random } from 'lodash'

export default {
  components: {
    paramSelect,
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      },
    },
  },
  data() {
    const typeList = [
      {
        label: '阈值',
        value: 1,
      },
      {
        label: '状态(判读描述中输正常值)',
        value: 2,
      },
      {
        label: '状态(判读描述中输异常值)',
        value: 3,
      },
      {
        label: '随时间不变',
        value: 4,
      },
      {
        label: '随时间递减',
        value: 5,
      },
      {
        label: '随时间递增',
        value: 6,
      },
      {
        label: '关联计算',
        value: 7,
      },
      {
        label: '范围变化',
        value: 9,
      },
    ]
    return {
      tableLoading: false, //表格加载动画
      paramVisible: false,
      typeList: typeList, // 查询参数
      query: {
        satelliteId: null,
        size: 10,
        current: 1,
      },
      queryCondition: {
        name: null,
        size: 10,
        current: 1,
        code: null,
      },
      total: 0,
      currentPage: 1,
      // 自动获取所有数据还是手动搜索
      useOption: true,
      tableData: [],
      // 保存接口返回的数据，用来判断行是否改变，umyui自带判断方法无法监听下拉框多选数据改变
      isAddChild: false,
      rowRule: {},
      formData: this.form,
    }
  },
  watch: {
    form(newData) {
      this.formData = newData
    },
    visible(newVal) {
      if (newVal) {
        this.getData()
      }
    },
  },
  computed: {
    getLabel() {
      return function (val) {
        const item = this.typeList.filter((item) => item.value === val)[0]
        return item ? item.label : '无'
      }
    },
  },
  methods: {
    /**
     * 点击保存
     */
    async saveEvent(row, index) {
      // 判断是否发生改变
      // 局部保存，并将行数据恢复到初始状态（如果 第二个参数record 为空则不改动行数据，只恢复状态）
      // 必须执行这个，不然下次点击保存，还是保存成功哦！状态没改变哦
      this.$refs.plxTable.reloadRow(row, null, null)
      // ...保存逻辑相关（后端呀，或者前端呀）
      if (!row.satelliteId) {
        row.satelliteId = this.formData.id
      }
      const ruleType = row.ruleType === 4 || row.ruleType === 5 || row.ruleType === 6
      if (!row.ruleType || (!ruleType && (!row.ruleDesc || row.ruleDesc.length < 1))) {
        this.$message.warning('判读规则及描述为必选项！')
        return
      }
      this.$set(row, 'loading', true)
      const copyRow = cloneDeep(row)
      if (isArray(copyRow.ruleDesc)) {
        copyRow.ruleDesc = copyRow.ruleDesc?.join()
      }
      if (copyRow.associateRules && copyRow.associateRules.length > 0) {
        copyRow.associateRules.forEach((rule) => {
          if (isArray(rule.ruleDesc)) {
            rule.ruleDesc = rule.ruleDesc.join()
          }
        })
      }
      const isBackStorage = row?.id?.length > 15
      if (!isBackStorage) {
        //新增不需要传id
        this.removeIds(copyRow)
      }
      try {
        const res = await satelliteModel.saveOrUpdateParamRule(copyRow)
        const {
          data: { status },
        } = res
        if (status) {
          this.$message({
            message: '修改成功',
            type: 'success',
          })
        }
      } catch (e) {
        console.log(e)
      }
      this.$set(row, 'loading', false)
    },
    //移除id
    removeIds(row) {
      delete row.id
      row.associateRules?.forEach((rule) => {
        delete rule.id
      })
    },
    // 删除判断规则
    async delRoleType(row, index) {
      const { id, hasChild } = row
      let { visibleData } = this.$refs.plxTable.getTableData()
      const isBackStorage = id?.length > 15
      if (!isBackStorage || hasChild) {
        // 该规则尚未保存到后台,父级id=row_12,子级id=1652932642218
        visibleData = this.filterNode(visibleData, row, 'id')
        // 获取之前已经展开的
        let eExpand = this.$refs.plxTable.getTreeExpandRecords()
        // 获取之前滚动的位置
        let scrollTop = this.$refs.plxTable.tableExample().getScroll().scrollTop
        // 删除完数据了，你可能需要重新载入数据
        this.$refs.plxTable.reloadData(visibleData).then(() => {
          // 需要在reloadData方法之前调用，然后把之前展开的用变量保存起来！
          eExpand.forEach((row) => {
            this.$refs.plxTable.setTreeExpand(row, true)
          })
          // 如果不调用滚动到之前的表格位置，那么你会感觉到当你重新赋值数据的时候，会滚动到顶部!
          // 注意树表格改变数据源滚动条滚动到顶部，你设置dataChangesScrollTop为false是一样滚动到顶部的，所以你还是用下面的方式滚动回去吧！
          this.$refs.plxTable.pagingScrollTopLeft(scrollTop)
        })
      }
      if (isBackStorage) {
        // 该规则存在后台
        const res = await satelliteModel.deleteParamRule(id)
        const { data } = res
        if (data.status) {
          this.$message.success('删除成功')
          await this.searchCondition()
        }
      }
    },
    filterNode(data, row, rowId) {
      let newData = data.filter((x) => x[rowId] !== row[rowId])
      newData.forEach(
        (x) =>
          x.associateRules &&
          (x.associateRules = this.filterNode(x.associateRules, row, rowId))
      )
      return newData
    },
    async getData() {
      this.tableLoading = true
      this.currentPage = 1
      this.isAdd = false
      this.query.satelliteId = this.satelliteId
      try {
        const res = await satelliteModel.queryAllRule(this.query)
        const {
          data: { status = false, info = [] },
        } = res
        if (status) {
          // this.$refs.plxTable.reloadData(info)
          this.total = info.length
          // info.forEach(v => {
          //   v._id = v.id || this.$fun.getUUID()
          // })
          info.forEach((v) => {
            if (v.associateRules && v.associateRules.length > 0) {
              v.associateRules.forEach((item) => {
                item.hasChild = true
              })
            }
          })
          // this.$refs.plxTable.reloadData(info)
          this.tableData = cloneDeep(info)
          this.tableData.forEach((v) => {
            if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
              v.ruleDesc = v.ruleDesc.split(',')
            }
            //遍历associateRules
            if (v.associateRules?.length > 0) {
              v.associateRules.forEach((v) => {
                if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
                  v.ruleDesc = v.ruleDesc.split(',')
                }
              })
            }
          })
        } else {
          this.isSuccess = false
        }
      } catch (error) {
        this.$message.error('配置获取失败')
      } finally {
        this.tableLoading = false
      }
    },
    // 搜索判读规则
    async searchCondition() {
      this.useOption = false
      this.currentPage = 1
      this.queryCondition.satelliteId = this.satelliteId
      const res = await satelliteModel.queryParamRuleByCondition(this.queryCondition)
      const {
        data: { info = [], status = false },
      } = res
      if (status) {
        // this.total = total
        info.forEach((v) => {
          if (v.associateRules && v.associateRules.length > 0) {
            v.associateRules.forEach((item) => {
              item.hasChild = true
            })
          }
        })
        this.total = info.length
        this.tableData = cloneDeep(info)
        this.tableData.forEach((v) => {
          if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
            const data = cloneDeep(v.ruleDesc)
            v.ruleDesc = data.split(',')
          }
          //遍历associateRules
          if (v.associateRules?.length > 0) {
            v.associateRules.forEach((v) => {
              if (v.procId === 77 && (v.ruleType === 2 || v.ruleType === 3)) {
                v.ruleDesc = v.ruleDesc.split(',')
              }
            })
          }
        })
      }
    },
    handleCurrentChange(e) {
      this.currentPage = e
    },
    // 重置搜索
    resetTable() {
      this.useOption = true
      this.queryCondition.name = null
      this.queryCondition.code = null
      this.queryCondition.current = 1
      this.getData()
    },
    openParam() {
      this.$refs.paramSelect.onParamSelectVisible()
    },
    async getInfo() {
      this.currentPage = 1
      const params = this.$refs.paramSelect.getSelectedParams()
      params.forEach((v) => {
        v.paramId = v.id
        delete v.id
      })

      if (!this.isAddChild) {
        params.forEach((v) => {
          v.fakeId = new Date().getTime() + random(1111, 9999999)
          v.isAssociated = false
          v.paramProcDesc = v.procDesc
          ;(v.ruleType = 1), //默认是1, 阈值
            (v.ruleDesc = null)
          delete v.procDesc
        })
        // 新增主规则
        this.total = params.length
        this.tableData = params
        // this.$refs.plxTable.reloadData(params)
      } else {
        // 新增被关联规则
        if (params?.length > 1 || params?.length === 0) {
          this.$message.warning('一次只能关联一条规则!')
          return
        }
        const { paraCode, paraName, paramId, procDesc, procId } = params[0]
        this.$set(this.rowRule, 'paraCode', paraCode)
        this.$set(this.rowRule, 'paraName', paraName)
        this.$set(this.rowRule, 'paramId', paramId)
        this.$set(this.rowRule, 'ruleDesc', null)
        this.$set(this.rowRule, 'paramProcDesc', procDesc)
        this.$set(this.rowRule, 'procId', procId)
      }
      this.paramVisible = false
    },
    // 判读规则提取
    paramProcDesc(row) {
      const str = row.paramProcDesc
      if (!str || str.length < 1) {
        return []
      }
      return this.getArr(str, row)
    },
    getArr(str, row) {
      const oneArr = str.split('|')
      const arr = []
      if (oneArr.length > 0) {
        oneArr.forEach((v) => {
          const obj = {
            value: v.split('-')[0],
            label: v.split('-')[1],
          }
          arr.push(obj)
        })
      }
      return arr
    },
    getParamProcDescLabel(row) {
      const str = row.paramProcDesc
      if (!str || row.procId !== 77) {
        return row.ruleDesc
      }
      const arr = this.getArr(str, row)
      if (row.procId === 77 && (row.ruleType === 2 || row.ruleType === 3)) {
        if (arr.length > 0 && isArray(row.ruleDesc)) {
          const labelArr = arr.filter((v) => row.ruleDesc.includes(v.value))
          const labels = labelArr.map((v) => v.label).join(' / ')
          return labels
        } else {
          return row.ruleDesc
        }
      }
      if (arr.length > 0) {
        const label = arr.filter((v) => v.value === row.ruleDesc)
        if (label && label.length > 0) {
          return label[0].label
        } else {
          return null
        }
      } else {
        return row.ruleDesc
      }
    },
    // 新增关联
    addAssociated(row) {
      let arr = row.associateRules
      if (!arr) {
        arr = []
      }
      // 生成随机数字
      const fakeId = new Date().getTime() * Math.round(Math.random() * 10)
      arr.push({
        hasChild: true,
        status: true,
        ruleType: 1, //默认是1,阈值
        ruleDesc: null,
        fakeId,
        id: fakeId,
      })
      row['associateRules'] = arr
      this.$refs.plxTable.setTreeExpand(row, true)
    },
    addChildRule(row) {
      this.rowRule = row
      this.isAddChild = true
      this.paramVisible = true
    },
    openVisible() {
      this.paramVisible = true
      this.isAddChild = false
    },
    // 改变类型
    changeType(row) {
      let { ruleType, procId, ruleDesc } = row
      if (procId === 77 && (ruleType === 2 || ruleType === 3)) {
        row.ruleDesc = []
      } else {
        if (isArray(ruleDesc) && ruleDesc.length === 1) {
          row.ruleDesc = ruleDesc.join()
        } else {
          row.ruleDesc = null
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.param-interpretation-rule {
  height: 100%;
  padding: 0 20px;
  .demand-put {
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;

    .put-item {
      display: flex;
      .el-button {
        width: 75px;
      }
    }

    .el-input {
      margin-right: 10px;
    }

    .tip-text {
      color: #d9480f;
      font-size: 16px;
      font-weight: bold;
      display: flex;
      align-items: center;
      margin-right: 20px;
    }
  }
  ::v-deep .plTableBox {
    .body--wrapper {
      &::-webkit-scrollbar {
        display: block !important;
        height: 18px;
        background-color: #f2f2f2;
      }
      &::-webkit-scrollbar:vertical {
        display: none !important;
      }
      /* 纵向滚动条 */
      &::-webkit-scrollbar-thumb {
        border-radius: 8px;
        background-color: #ddd;
      }
      &::-webkit-scrollbar-thumb:hover {
        background: #ccc;
      }
    }
  }

  .visible-param {
    ::v-deep .el-table__header-wrapper .el-checkbox {
      display: none;
    }
  }
}
</style>
