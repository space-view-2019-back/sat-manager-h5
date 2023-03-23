<template>
  <div>
    <div>
      <span style="color:#409eff">当前卫星：{{this.formData.cnName}}</span>
    </div>
    <!-- 已配置tcp列表 -->
    <el-table ref="tcpTable" :data="tcpList" v-loading="loading">
      <el-table-column label="使用类型" prop="type">
        <template slot-scope="{row}">
          <span> {{ typeKeyVal[row.type] }} </span>
        </template>
      </el-table-column>
      <el-table-column label="供应商" prop="providerId">
        <template slot-scope="{row}">
          <span> {{ providerKeyVal[row.providerId] }} </span>
        </template>
      </el-table-column>
      <el-table-column label="IP" prop="host">
        <template slot-scope="{row}">
          <span> {{ row.host }} </span>
        </template>
      </el-table-column>
      <el-table-column label="端口号" prop="port">
        <template slot-scope="{row}">
          <span> {{ row.port }} </span>
        </template>
      </el-table-column>
      <el-table-column label="连接名" prop="name">
        <template slot-scope="{row}">
          <span> {{ row.name }} </span>
        </template>
      </el-table-column>
      <el-table-column label="数据协议类型" prop="dataType">
        <template slot-scope="{row}">
          {{ getDataType(row) }}
        </template>
      </el-table-column>
      <el-table-column label="是否为测试tcp" prop="isTest">
        <template slot-scope="{row}">
          <el-tag :type="row.isTest?'success':'info'">{{row.isTest?'是':'否'}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否为服务端" prop="isServer">
        <template slot-scope="{row}">
          <el-tag :type="row.isServer?'success':'info'">{{row.isServer?'是':'否'}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否禁用" prop="isDisable">
        <template slot-scope="{row}">
          <el-tag :type="row.isDisable?'success':'info'">{{row.isDisable?'是':'否'}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column width="120" label="操作">
        <template slot-scope="{row}">
          <el-button type="text" @click="updateTcp(row)">修改</el-button>
          <el-popconfirm
            v-if="!showTip"
            cancel-button-text='取消'
            confirm-button-text='确定'
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="removeTcp(row.id)"
          >
            <el-button slot="reference" type="text" style="margin-left:5px">删除</el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <span class="add-tcp" @click="addTcp()">
      ＋Tcp配置
    </span>
    <!-- 编辑对话框 -->
    <el-dialog
      :before-close="handleClose"
      :close-on-click-modal="false"
      :visible.sync="visible"
      :append-to-body="true"
      title="Tcp配置信息"
    >
      <div>
        <span>当前状态：</span>
        <el-tag :type="isUpdate?'default':'success'">{{isUpdate?'更新':'新增'}}</el-tag>
      </div>
      <el-form ref="formTcp" :model="formTcp" :rules="rulesTcp" label-position="top" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="使用类型" prop="type">
              <el-select v-model="formTcp.type" @change="changeType" placeholder="使用类型" style="width: 100%">
                <el-option v-for="item in typeOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商" prop="providerId">
              <el-select v-model="formTcp.providerId"  @change="changeProviderId" placeholder="请选择地面站" style="width: 100%">
                <el-option v-for="item in providerOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="卫星名称">
              <el-input :value="formData.cnName" disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="IP" prop="host">
              <el-input v-model.trim="formTcp.host" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="端口号" prop="port">
              <el-input v-model.number="formTcp.port" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="连接名" prop="name">
              <el-input v-model="formTcp.name" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="卫星标识" prop="catalogNumber">
              <el-input v-model="formTcp.catalogNumber" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="Tcp描述">
              <el-input v-model="formTcp.tcpDesc" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="是否为服务端">
              <el-switch v-model="formTcp.isServer"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="是否禁用">
              <el-switch v-model="formTcp.isDisable"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="数据协议类型" prop="dataType">
              <el-select v-model="formTcp.dataType" placeholder="请选择数据协议类型" style="width: 100%">
                <el-option v-for="item in dataTypeOptions" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="formTcp.dataType === 1" key="guide">
            <el-form-item label="引导头" prop="guide">
              <el-input v-model="formTcp.guide" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="formTcp.dataType === 1" key="telemLength">
            <el-form-item label="遥测帧长度(字节)" prop="telemLength">
              <el-input v-model.number="formTcp.telemLength" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="formTcp.dataType === 4" key="secretKey">
            <el-form-item label="密钥（加密方式XorForHex）">
              <el-input v-model="formTcp.secretKey" clearable></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="saveTcp">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { cloneDeep } from 'lodash'
import TcpServerModel from 'api/sat-information/TcpServerModel'
import { validateIp } from 'utils/validate'
export default {
  name: "TcpPane",
  props: {
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    providerOptions: {
      type: Array,
      default: () => {
        return []
      }
    },
  },
  data() {
    const rulesTcp = {
      name: [{
        required: true,
        message: '请输入名称',
        trigger: 'blur'
      }],
      providerId: [{
        required: true,
        message: '请选择供应商',
        trigger: 'change'
      }],
      host: [{
        validator: validateIp,
        trigger: 'blur'
      }],
      port: [{
        required: true,
        message: '请输入端口号',
        trigger: 'blur'
      },{
        type: 'number',
        message: '端口号必须为数字',
      }],
      type: [{
        required: true,
        message: '请选择使用类型',
        trigger: 'change'
      }],
      dataType: [{
        required: true,
        message: '请选择数据协议类型',
        trigger: 'change'
      }],
      guide: [{
        required: true,
        message: '请输入引导头',
        trigger: 'blur'
      }],
      telemLength: [{
        required: true,
        message: '请输入遥测帧长度',
        trigger: 'blur'
      },{
        type: 'number',
        message: '遥测帧长度必须为数字',
      }],
    }
    return {
      //表格loading
      loading: false,
      //是否为更新状态
      isUpdate: false,
      showTip: false,
      //编辑对话框
      visible: false,
      //tcp状态
      isUpdate: true,
      //父级表单
      formData: this.form,
      //表单校验规则
      rulesTcp: rulesTcp,
      //tcp表单
      formTcp: {
        satelliteId: '',
        providerId: '',
        name: '',
        host: '',
        port: '',
        isDisable: false,
        isTest: false,
        type: '',
        tcpDesc: '',
        catalogNumber: '',
        isServer: false,
        dataType: '',
        dataHandle: '',
        guide: '1ACFFC1D',
        telemLength: '',
        secretKey: '',
      },
      //tcp配置列表
      tcpList: [],
      //使用类型
      typeOptions: [{
        id: 1,
        name: '遥测帧接收'
      }, {
        id: 2,
        name: '指令发送'
      }, {
        id: 3,
        name: '实时数传接收'
      }],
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
      typeKeyVal: {
        1: '遥测帧接收',
        2: '指令发送',
        3: '实时数传接收'
      },
      //供应商键值对
      providerKeyVal: {}
    }
  },
  methods: {
    // 获取数据协议类型
    getDataType(row) {
      switch (row.dataType) {
        case 1:
          return '直连'
        case 3:
          return '运营商协议'
        case 4:
          return '运营商协议-加密'
        default:
          return '-'
      }
    },
    // 获取当前卫星所关联的Tcp列表
    getTcpListBySatelliteId (satelliteId) {
      this.loading = true
      TcpServerModel.listTcpServer(satelliteId).then(res => {
        const { status, data: { info } } = res
        if(status === 200) this.tcpList = info
      }).finally(() => {
        this.loading = false
      })
    },
    //新增Tcp
    addTcp () {
      this.visible = true
      this.isUpdate = false
      this.formTcp = this.$options.data().formTcp
      this.$nextTick(() => {
        this.$refs.formTcp?.clearValidate()
      })
    },
    //根据使用类型和供应商过滤tcp
    filterTcp (tcpList) {
      const currentTcp =  tcpList.filter(item => {
        return item.type == this.formTcp.type && item.providerId == this.formTcp.providerId
      })
      if (!!currentTcp[0]?.id) {
        //更新状态
        this.isUpdate = true
        this.formTcp = cloneDeep(currentTcp[0])
        let [preDataHandle, postDataHandle] = this.formTcp.dataHandle?.split('_')
        if (this.formTcp.dataType === 1) {
          this.formTcp.guide = preDataHandle
          this.formTcp.telemLength = Number(postDataHandle)
        } else if (this.formTcp.dataType === 4) {
          this.formTcp.secretKey = postDataHandle
        }
      } else {
        //新增状态
        delete this.formTcp.id
        this.isUpdate = false
        this.formTcp.satelliteId = this.formData.id
      }
    },
    //修改Tcp
    updateTcp (row) {
      this.formTcp = Object.assign(this.formTcp, cloneDeep(row))
      this.visible = true
      this.isUpdate = true
      if (!this.formTcp.dataHandle) return
      let [preDataHandle, postDataHandle] = this.formTcp.dataHandle.split('_')
      if (this.formTcp.dataType === 1) {
        this.formTcp.guide = preDataHandle
        this.formTcp.telemLength = Number(postDataHandle)
      } else if (this.formTcp.dataType === 4) {
        this.formTcp.secretKey = postDataHandle
      }
    },
    //删除
    async removeTcp (id) {
      const { data : { status } } = await TcpServerModel.removeTcpServe(id)
      if (status) {
        this.$message.success('删除成功!')
        this.getTcpListBySatelliteId(this.formTcp.satelliteId)
      } else {
        this.$message.error('删除失败!')
      }
    },
    //关闭对话框
    handleClose () {
      this.visible = false
    },
    //修改使用类型
    changeType () {
      this.filterTcp(this.tcpList)
    },
    //修改供应商
    changeProviderId () {
      this.filterTcp(this.tcpList)
    },
    //保存Tcp
    saveTcp () {
      this.$refs.formTcp.validate(async (valid) => {
        if (valid) {
          if (this.formTcp.dataType === 1) {
            this.formTcp.dataHandle = this.formTcp.guide + '_' + this.formTcp.telemLength
          } else if (this.formTcp.dataType === 4) {
            this.formTcp.dataHandle = 'XorForHex_' + this.formTcp.secretKey
          } else {
            this.formTcp.dataHandle = ''
          }
          const { data: { status } } =  await TcpServerModel.addOrUpdateTcpServe(this.formTcp)
          if (status) {
            this.getTcpListBySatelliteId(this.formTcp.satelliteId)
            this.$message.success(this.isUpdate?'更新成功!':'新增成功!')
            this.visible = false
          } else {
            this.$message.error(this.isUpdate?'更新失败!':'新增失败!')
          }
        } else {
          return false;
        }
      });
    },

  },
  watch: {
    form: {
      handler (newValue) {
        this.formData = newValue
        this.formTcp.satelliteId = newValue.id
        this.getTcpListBySatelliteId(this.formTcp.satelliteId)
      },
      deep: true,
      immediate:true
    },
    providerOptions: {
      handler (newValue) {
        newValue?.forEach(item => {
          this.providerKeyVal[item.id] = item.name
        });
      },
      deep: true,
      immediate:true
    }
  }
}
</script>

<style scoped lang="scss">
.add-tcp {
  margin: 20px 0;
  display: block;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  box-shadow: 0 0 1px 1px #D9D9D9;
  border: 1px dashed #D9D9D9;
  border-radius: 5px;
}
::v-deep .el-dialog {
  width: 70%;
}
::v-deep .el-tag {
  width: 50px;
  text-align: center;
}
</style>
