<template>
  <div class="cots-components">
    <Search
      :SatelliteGroup="SatelliteGroup"
      :satelliteGroupList="satelliteGroupList"
      :userList="userList"
      :unitGroupList="unitGroupList"
      :providerConfig="providerConfig"
      :componentList="componentList"
      :unitGroupVoList="unitGroupVoList"
    />
    <Table
      :SatelliteGroup="SatelliteGroup"
      :satelliteGroupList="satelliteGroupList"
      :userList="userList"
      :unitGroupList="unitGroupList"
      :providerConfig="providerConfig"
      :componentList="componentList"
      :unitGroupVoList="unitGroupVoList"
    />

    <ruleInterpretation :userList="userList" />
  </div>
</template>

<script>
import Search from './components/Search'
import Table from './components/Table'
import ruleInterpretation from './components/ruleInterpretation'
import UserModel from 'api/sat-basic/UserModel.js'
import cotsComponentApi from 'api/sat-basic/cotsComponent.js'

import store from 'store/store'
export default {
  data() {
    return {
      SatelliteGroup: [], // 嵌套
      satelliteGroupList: {}, // 非嵌套
      userList: [], // 用户列表
      unitGroupList: [], // 部件统称
      providerConfig: [], // 厂家名称
      componentList: [], // 部件列表
      unitGroupVoList: [], // 部件
    }
  },
  methods: {
    init() {
      this.queryAuthedSatelliteGroup()
      this.getShortUrl()
      this.getUserList()
      this.getSatelliteUnitQueryConfig()
    },
    /**
     * 部件列表
     */
    async getSatelliteUnitQueryConfig() {
      const res = await cotsComponentApi.getSatelliteUnitQueryConfig()
      if (res.data.status) {
        this.componentList = res.data.info.unitGroupVoList
        this.unitGroupVoList = res.data.info.unitGroupList.map((i) => ({
          value: i,
          label: i,
        }))
      }
    },
    async getUserList() {
      const res = await cotsComponentApi.getAllUser()
      if (res.data.status) {
        store.commit('faultManagement/SET_USERID_NICKNAME_MAPS', res.data.info)
        this.userList = Object.keys(res.data.info).map((key) => ({
          value: key,
          label: res.data.info[key],
        }))
        console.log(this.userList, 'this.userList');
        store.commit('faultManagement/SET_USERLIST', this.userList)
      }
    },

    /**
     * 供应商列表
     */
    async getShortUrl() {
      const res = await cotsComponentApi.getShortUrl()
      if (res.data.status) {
        this.providerConfig = res.data.info.map((i) => ({ value: i, label: i }))
      }
    },
    async queryAuthedSatelliteGroup() {
      const res = await UserModel.queryAuthedSatelliteGroup()
      if (res.data.status) {
        this.satelliteGroupList = res.data.info
        Object.keys(res.data.info).forEach((key, index) => {
          const data = {
            value: key,
            label: key,
            children: res.data.info[key].map((item) => ({
              label: item.cnName,
              value: item.id,
            })),
          }
          this.SatelliteGroup.push(data)
        })
      }
    },
  },
  components: {
    Search,
    Table,
    ruleInterpretation,
  },
  created() {
    this.init()
  },
}
</script>

<style lang="scss" scoped>
.cots-components {
  position: relative;
  height: 100%;
}
</style>
