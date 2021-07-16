<template>
  <div class="ground-main">
    <Header @sonEvent="sonEvent" :loading="loading"/>
    <Table :tableData="tableData"/>
    <Modal :isVisible="isVisible" @sonEvent="sonEvent" :option="option"/>
  </div>
</template>

<script>
import Header from './components/Header'
import Table from './components/Table'
import Modal from './components/Modal'
import { merge } from 'lodash'
import { getStationList } from 'api/sat-station/stationModel'

let vm
export default {
  name: 'index',
  components: {
    Header,
    Table,
    Modal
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
        visible: 'unVisibleFun'
      },
      // 模态框是否显示
      isVisible: false,
      tableData: []
    }
  },
  created () {
    vm = this
    this.getData()
  },
  methods: {
    // 请求数据
    getData () {
      vm.loading = true
      getStationList({ status: false }).then((res) => {
        if (res.status === 200) {
          const { data: { info } } = res
          // 数据处理
          console.log(info)
          console.log(vm.listFilter(info))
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
      vm.option = true
      vm.isVisible = true
      console.log('新增')
    },
    // 删除
    delFun (params) {
      vm.option = false
      vm.isVisible = true
      console.log('删除')
    },
    // 启用
    enableFun (params) {
      console.log('启用')
    },
    // 禁用
    unEnableFun (params) {
      console.log('禁用')
    },
    // 关闭模态框
    unVisibleFun () {
      vm.isVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.ground-main {
  padding: 20px;
}
</style>
