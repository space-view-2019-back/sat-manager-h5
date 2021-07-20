<template>
  <div class="ground-main">
    <ground-header @sonEvent="sonEvent" :loading="loading" :query="query"/>
    <ground-table :tableData="tableData" :loading="loading" @sonEvent="sonEvent"/>
    <ground-modal
      :providerList="providerList"
      :isVisible="isVisible"
      @sonEvent="sonEvent"
      :option="option"
      :form="form"
      title="地面站信息"
    />

  </div>
</template>

<script>
import { merge } from 'lodash'
import groundHeader from './components/Header'
import groundTable from './components/Table'
import groundModal from './components/Modal'
import {
  getStationList,
  saveOrUpdateStation,
  getProviderList,
  stationChangeStatus,
  removeStation
}
  from 'api/sat-station/stationModel'

let vm
export default {
  name: 'index',
  components: {
    groundHeader,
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
        // 关闭模态框
        visible: 'unVisibleFun',
        // 修改
        edit: 'editFun',
        // 保存
        save: 'saveEditFun',
        change: 'changeFun'
      },
      // 模态框是否显示
      isVisible: false,
      tableData: [],
      form: {},
      // 查询参数
      query: {},
      // 运营商列表
      providerList: []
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
      getStationList(vm.query).then((res) => {
        if (res.status === 200) {
          const { data: { info } } = res
          // 数据处理
          vm.tableData = vm.listFilter(info)
        }
      }).finally(() => {
        vm.loading = false
      })
      getProviderList().then((res => {
        if (res.status === 200) {
          const { data: { info } } = res
          vm.providerList = info
        }
      }))
    },
    // 数组处理
    listFilter (list) {
      const arr = []
      for (let i = 0; i < list.length; i++) {
        if (list[i].functions.length > 0 && Array.isArray(list[i].functions)) {
          list[i].functions.forEach((v, index) => {
            const newObj = { ...list[i].stationDetails[index] }
            delete newObj.id
            const newListItem = merge(list[i], newObj)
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
      vm[vm.eventList[event]](params)
    },
    // 新增
    addFun (params) {
      vm.form = {}
      vm.option = true
      vm.isVisible = true
    },
    // 删除
    delFun (params) {
      const ids = this.$store.getters.stationids
      if (ids.length < 1) {
        this.$message.warning('请至少选择一项进行操作!')
        return
      }
      vm.$confirm('此操作将删除该地面站, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        removeStation({ ids }).then(res => {
          if (res.status) {
            vm.$message.success('成功')
            vm.getData()
          }
        })
      }).catch(() => {})
    },
    // 启用
    enableFun (params) {
      vm.changeStatus(true)
    },
    // 禁用
    unEnableFun (params) {
      vm.changeStatus(false)
    },
    changeFun (params) {
      const { status } = params
      vm.changeStatus(!status)
    },
    // 启用禁用
    changeStatus (status) {
      const ids = this.$store.getters.stationids
      const description = 'test'
        stationChangeStatus({ ids, status, description }).then(res => {
        if (res.status) {
          vm.$message.success('成功')
          vm.getData()
        }
      })
    },
    // 关闭模态框
    unVisibleFun () {
      vm.isVisible = false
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
      const data = saveOrUpdateStation(vm.form)
      data.then(res => {
        if (res.status) {
          vm.getData()
          vm.$message.success('成功')
          vm.isVisible = false
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.ground-main {
  padding: 20px;
}
</style>
