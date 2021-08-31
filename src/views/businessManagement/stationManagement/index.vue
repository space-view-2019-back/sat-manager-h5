<template>
  <div class="ground-main">
    <common-header @sonEvent="sonEvent" :checkNum="checkNum" :loading="loading">
      <template slot="put-box">
        <div class="put-item">
          <span class="put-title">地面站查找：</span>
          <el-input
            placeholder="请输入地面站"
            v-model="query.name">
          </el-input>
        </div>
        <div class="put-item">
          <span class="put-title">状态：</span>
          <el-select v-model="query.status" clearable placeholder="请选择">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </div>
        <div class="put-item">
          <span class="put-title">运营商：</span>
          <el-select v-model="query.providerId" clearable placeholder="请选择">
            <el-option
              v-for="item in providerList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </div>
      </template>
    </common-header>
    <ground-table :tableData="tableData" :checkNum="checkNum" :loading="loading" @sonEvent="sonEvent"
                  ref="stationTable" :provider-list="providerList" />
    <ground-modal
      :provider-list="providerList"
      :isVisible.sync="isVisible"
      @sonEvent="sonEvent"
      :option="option"
      :form="form"
      title="地面站信息"
    />

  </div>
</template>

<script>
import { merge, cloneDeep } from 'lodash'
import CommonHeader from 'components/CommonHeader'
import groundTable from './components/Table'
import groundModal from './components/Modal'
import api from 'api/sat-station/stationModel'

let vm
export default {
  name: 'index',
  components: {
    CommonHeader,
    groundTable,
    groundModal
  },
  data () {
    return {
      // 加载中
      loading: false,
      // 用户操作 true新增 false 为修改
      option: true,
      // 事件汇总
      eventList: {
        add: 'addFun',
        del: 'delFun',
        // 启用
        enable: 'enableFun',
        // 禁用
        unEnable: 'unEnableFun',
        // 查询
        query: 'getData',
        // 修改
        edit: 'editFun',
        // 保存
        save: 'saveEditFun',
        change: 'changeFun',
        // 重置表格多选
        cancelCurrent: 'cancelCurrentFun',
        changeNumeric: 'changeNumericFun'
      },
      // 模态框是否显示
      isVisible: false,
      tableData: [],
      form: {},
      // 查询参数
      query: {},
      // 运营商列表
      providerList: [],
      // 当前选中项
      checkNum: 0,
      options: [{
        value: 'true',
        label: '启用'
      }, {
        value: 'false',
        label: '禁用'
      }],
      // 选中地面站对应功能的状态
      functionIds: null,
      // 选中的地面站
      stationids: null
    }
  },
  created () {
    vm = this
    vm.getData()
  },
  methods: {
    // 请求数据
    getData () {
      vm.loading = true
      Promise.all([api.getStationList(vm.query), api.getProviderList()]).then(res => {
        if (res[1].status === 200) {
          const { data: { info } } = res[1]
          vm.providerList = info
        }
        if (res[0].status === 200) {
          const { data: { info } } = res[0]
          // 数据处理
          vm.tableData = vm.listFilter(info)
        }
      }).finally(() => {
        vm.loading = false
      })
    },
    // 数组处理
    listFilter (list) {
      const arr = []
      for (let i = 0; i < list.length; i++) {
        if (list[i].stationDetails.length > 0 && Array.isArray(list[i].stationDetails)) {
          list[i].stationDetails.forEach((v, index) => {
            // 深度克隆stationDetails子项
            const newObj = cloneDeep(v)
            newObj.statusId = newObj.id
            delete newObj.id
            const newList = cloneDeep(list[i])
            // 父级分别合并子项
            const newListItem = merge(newList, newObj)
            arr.push(newListItem)
          })
          // vm.listFilter(list)
          // break
        }
      }
      return arr
    },
    // 子组件事件管理
    sonEvent (event, params) {
      // 触发对应事件
      try {
        vm[vm.eventList[event]](params)
      } catch (err) {
        console.error('该事件不存在或执行出错')
      }
    },
    // 新增
    addFun (params) {
      vm.form = {}
      vm.option = true
      vm.isVisible = true
    },
    // 删除
    delFun (params) {
      const ids = vm.stationids
      if (ids.length < 1) {
        this.$message.warning('请至少选择一项进行操作!')
        return
      }
      vm.$confirm('此操作将删除该地面站, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        api.removeStation({ ids }).then(res => {
          if (res.status) {
            vm.$message.success('成功')
            vm.getData()
          }
        })
      }).catch(() => {
      })
    },
    // 启用
    enableFun (params) {
      vm.getChildId()
      vm.changeStatus(true)
    },
    // 多选找到下属ID
    getChildId () {
      const ids = vm.stationids
      let arr = null
      const idsArr = []
      if (ids && ids.length > 0) {
        arr = ids.split(',')
        arr.forEach(v => {
          this.tableData.forEach(c => {
            if (v === c.id) {
              if (c.stationDetails && c.stationDetails.length > 0) {
                c.stationDetails.forEach(e => {
                  idsArr.push(e.id)
                })
              }
            }
          })
        })
        const newList = new Set(idsArr)
        let str = ''
        newList.forEach(v => {
          str += v + ','
        })
        console.log(str)
        vm.functionIds = str.slice(0, str.length - 1)
      }
    },
    // 禁用
    unEnableFun (params) {
      vm.getChildId()
      vm.changeStatus(false)
    },
    changeFun (params) {
      console.log(params)
      const { isEnabled, id, statusId } = params
      vm.stationids = id
      vm.functionIds = statusId
      vm.changeStatus(!isEnabled)
    },
    // 启用禁用
    changeStatus (isEnabled) {
      const ids = vm.functionIds
      if (!ids || ids.length < 1) {
        this.$message.warning('请至少选择一项进行操作!')
        return
      }
      api.setStationStatus({
        ids,
        isEnabled
      }).then(res => {
        if (res.status) {
          vm.$message.success('成功')
          vm.getData()
        }
      })
    },
    // 编辑一行数据
    editFun (row) {
      vm.form = row
      vm.option = false
      vm.isVisible = true
    },
    // 保存
    saveEditFun () {
      // 新增 或 修改
      const data = api.saveOrUpdateStation(vm.form)
      data.then(res => {
        if (res.status) {
          vm.getData()
          vm.$message.success('成功')
          vm.isVisible = false
        }
      })
    },
    // 重置表格多选
    cancelCurrentFun () {
      vm.$refs.stationTable.setCurrent()
    },
    // 同步选项
    changeNumericFun ({ index, ids, fids }) {
      vm.checkNum = index
      vm.stationids = ids
      vm.functionIds = fids
    }
  }
}
</script>

<style scoped lang="scss">
.ground-main {
  padding: 20px 20px 0;
}
</style>
