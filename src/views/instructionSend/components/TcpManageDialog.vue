<template>
  <el-dialog title="Tcp管理" v-if="isVisible" :visible.sync="isVisible" :width="'60vw'">
    <u-table :data="tcpList" stripe empty-text="暂无数据..." size="small" beautifyTable
             :border="false" show-body-overflow="tooltip" style="width:100%">
      <u-table-column label="序号" type="index" align="center" width="50"/>
      <u-table-column label="运营商" align="center" min-width="80" prop="provider.name"/>
      <u-table-column label="类型" align="center" min-width="80">
        <template slot-scope="{row}">
          <el-tag v-if="row.isServer">服务端</el-tag>
          <el-tag v-if="!row.isServer" type="success">客户端</el-tag>
        </template>
      </u-table-column>
      <u-table-column label="名称" align="center" min-width="120" prop="name"/>
      <u-table-column label="地址" align="center" min-width="120" prop="host"/>
      <u-table-column label="端口" align="center" min-width="80" prop="port"/>
      <u-table-column label="描述" align="center" min-width="200" prop="tcpDesc"/>
      <u-table-column label="断开/重连" align="center" min-width="150">
        <template slot-scope="{row}">
          <el-switch
            :value="row.isConnect"
            active-text="连接"
            inactive-text="断开"
            @change="(e)=>onConnectSwitch(e,row.id)">
          </el-switch>
        </template>
      </u-table-column>
    </u-table>
  </el-dialog>
</template>

<script>
import TcpServerModel from 'api/sat-information/TcpServerModel'

export default {
  data () {
    return {
      isVisible: false,
      tcpList: [],
      satelliteId: null,
      isEnabled: false
    }
  },
  methods: {
    async getTcpList () {
      let isDisable = false
      let promise = await TcpServerModel.listTcpServer(this.satelliteId, isDisable)
      this.tcpList = promise.data.info
    },
    showDialog (satelliteId) {
      this.isVisible = true
      this.satelliteId = satelliteId
      this.getTcpList()
    },
    async onConnectSwitch (newStatus, serviceId) {
      if (newStatus) {
        /* 连接操作 */
        await TcpServerModel.operation(serviceId, 1)
      } else {
        /* 断开操作 */
        await TcpServerModel.operation(serviceId, 2)
      }
      await this.getTcpList()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
</style>
