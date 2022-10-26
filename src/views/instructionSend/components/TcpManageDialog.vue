<template>
  <el-dialog title="Tcp管理" v-if="isVisible" :visible.sync="isVisible" :width="'60vw'">
    <u-table :data="tcpList" stripe empty-text="暂无数据..." size="small" beautifyTable
             :border="false" show-body-overflow="tooltip" style="width:100%">
      <u-table-column label="序号" type="index" align="center" width="50"/>
      <u-table-column label="运营商" align="center" min-width="80" prop="provider.name"/>
      <u-table-column label="卫星名称" align="center" min-width="80">
        <template slot-scope="{ row }">
          {{ row.tempSatellite.cnName }}
        </template>
      </u-table-column>
      <u-table-column label="类型" align="center" min-width="80">
        <template slot-scope="{row}">
          <el-tag v-if="row.isServer">服务端</el-tag>
          <el-tag v-if="!row.isServer" type="success">客户端</el-tag>
        </template>
      </u-table-column>
      <u-table-column label="使用类型" align="center" min-width="100">
        <div slot-scope="{row}">
          {{ (typeOptions.find(item => item.id === row.type) || {}).name }}
        </div>
      </u-table-column>
      <u-table-column label="名称" align="center" min-width="120" prop="name"/>
      <u-table-column label="地址" align="center" min-width="100" prop="host"/>
      <u-table-column label="端口" align="center" min-width="80" prop="port"/>
      <u-table-column label="数据协议类型" align="center" min-width="100" prop="port">
        <template slot-scope="{row}">
          {{ (dataTypeOptions.find(item => item.id === row.dataType) || {}).name }}
        </template>
      </u-table-column>
      <u-table-column label="传输状态" align="center" min-width="80" prop="port">
        <template slot-scope="{row}">
          <div class="status" :class="{ close: !row.isReceive }" />
        </template>
      </u-table-column>
      <u-table-column label="连接状态" align="center" min-width="80" prop="port">
        <template slot-scope="{row}">
          <div class="status" :class="{ close: !row.isConnect }" />
        </template>
      </u-table-column>

      <u-table-column label="屏蔽/放行" align="center" min-width="150">
        <template slot-scope="{row}">
          <el-switch
            :value="!row.isDisable"
            active-text="放行"
            inactive-text="屏蔽"
            @change="(e) => onConnectSwitch(e, row.id)"
          >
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
      isEnabled: false,
      dataTypeOptions: [{
        id: 1,
        name: '直连'
      }, {
        id: 3,
        name: '运营商协议'
      }, {
        id: 4,
        name: '运营商协议-加密'
      }],
      typeOptions: [{
        id: 1,
        name: '遥测帧接收'
      }, {
        id: 2,
        name: '指令发送'
      }, {
        id: 3,
        name: '实时数传接收'
      }]
    }
  },
  methods: {
    async getTcpList () {
      let promise = await TcpServerModel.listTcpServer(this.satelliteId)
      this.tcpList = promise.data.info
    },
    showDialog (satelliteId) {
      this.isVisible = true
      this.satelliteId = satelliteId
      this.getTcpList()
      this.dataReceive()
    },
    async onConnectSwitch(newStatus, tcpId) {
      if (newStatus) {
        /* 连接操作 */
        await TcpServerModel.dataReceive(tcpId, true);
      } else {
        /* 断开操作 */
        await TcpServerModel.dataReceive(tcpId, false);
      }
      await this.getTcpList()
    },
    dataReceive () {
      clearInterval(this.timer)
      this.timer =  setInterval(async() => {
        this.getTcpList()
      }, 1500)
    },
  },
  watch: {
    isVisible() {
      if (!this.isVisible) {
        clearInterval(this.timer)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.status {
  margin: 0 auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #64da2a;
}

.close {
  background-color: #ff2727;
}
</style>
