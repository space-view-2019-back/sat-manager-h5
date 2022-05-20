<template>
  <div>
    <div>
      <span style="margin-right:10px">Tcp状态:</span>
      <el-tag type="success" v-if="isUpdate">更新状态</el-tag>
      <el-tag v-else>新增状态</el-tag>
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
            <el-input v-model="formTcp.host" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="端口号" prop="port">
            <el-input v-model="formTcp.port" clearable></el-input>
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
          <el-form-item label="是否为测试tcp">
            <el-switch v-model="formTcp.isTest"></el-switch>
          </el-form-item>
        </el-col>
        <el-col :span="3">
          <el-form-item label="是否为服务端">
            <el-switch v-model="formTcp.isServer"></el-switch>
          </el-form-item>
        </el-col>
        <el-col :span="2">
          <el-form-item label="是否禁用">
            <el-switch v-model="formTcp.isDisable"></el-switch>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script>
import { cloneDeep } from 'lodash'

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
        return {}
      }
    },
  },
  inject: {
    tcpData: {
      default: () => {
        return {
          tcpList: []
        }
      }
    }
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
        trigger: 'blur'
      }],
      host: [{
        required: true,
        message: '请输入域名',
        trigger: 'blur'
      }],
      port: [{
        required: true,
        message: '请输入端口号',
        trigger: 'blur'
      }],
      type: [{
        required: true,
        message: '请选择使用类型',
        trigger: 'blur'
      }],
    }
    return {
      //tcp状态
      isUpdate:true,
      //父级表单
      formData: this.form,
      //表单校验规则
      rulesTcp: rulesTcp,
      //tcp表单
      formTcp: {
        satelliteId: '',
        providerId: '1',
        name: '',
        host: '',
        port: '',
        isDisable: false,
        isTest: false,
        type: '1',
        tcpDesc: '',
        catalogNumber: '',
        isServer: false
      },
      //tcp配置列表
      tcpList: [],
      //使用类型
      typeOptions: [{
        id: '1',
        name: '遥测帧接收'
      }, {
        id: '2',
        name: '指令发送'
      }, {
        id: '3',
        name: '实时数传接收'
      }],
    }
  },
  methods: {
    //修改使用类型
    changeType() {
      this.filterTcp(this.tcpList)
    },
    //修改供应商
    changeProviderId() {
      this.filterTcp(this.tcpList)
    },
    //根据使用类型和供应商过滤tcp
    filterTcp(tcpList) {
      console.log(tcpList);
      const currentTcp =  tcpList.filter(item => {
        return item.type == this.formTcp.type && item.providerId == this.formTcp.providerId
      })
      if(!!currentTcp[0]?.id){
        this.isUpdate = true
        this.formTcp.id = currentTcp[0] ? currentTcp[0].id : ''
      }else{
        this.isUpdate = false
      }
      this.formTcp.name = currentTcp[0] ? currentTcp[0].name : ''
      this.formTcp.host = currentTcp[0]? currentTcp[0].host : ''
      this.formTcp.port = currentTcp[0]? currentTcp[0].port : ''
      this.formTcp.isDisable = currentTcp[0] ? currentTcp[0].isDisable : false
      this.formTcp.isTest = currentTcp[0] ? currentTcp[0].isTest : false
      this.formTcp.tcpDesc = currentTcp[0] ? currentTcp[0].tcpDesc : ''
      this.formTcp.catalogNumber = currentTcp[0] ? currentTcp[0].catalogNumber : ''
      this.formTcp.isServer = currentTcp[0]? currentTcp[0].isServer : false
    }
  },
  watch: {
    form(newData) {
      this.formData = newData
      this.formTcp.satelliteId = newData.id
    },
    tcpData: {
      handler (newValue) {
        this.tcpList =  cloneDeep(newValue.tcpList)
        this.filterTcp(this.tcpList)
      },
      deep: true
    }
  }
}
</script>
