<template>
  <div>
    <el-form ref="formTcp" :model="formTcp" :rules="rulesTcp" label-position="top" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="连接名" prop="name">
            <el-input v-model="formTcp.name" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="卫星名称">
            <el-input :value="formData.cnName" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="供应商" prop="providerId">
            <el-select v-model="formTcp.providerId" clearable placeholder="请选择地面站" style="width: 100%">
              <el-option v-for="item in providerOptions" :key="item.id" :label="item.name" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="域名" prop="host">
            <el-input v-model="formTcp.host" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="端口号" prop="port">
            <el-input v-model="formTcp.port" clearable></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="使用类型" prop="type">
            <el-select v-model="formTcp.type" clearable placeholder="使用类型" style="width: 100%">
              <el-option v-for="item in typeOptions" :key="item.id" :label="item.name" :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="两行编号" prop="catalogNumber">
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
      formData: this.form,
      rulesTcp: rulesTcp,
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
        isServer: false
      },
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
    };
  },
  watch: {
    form(newData) {
      this.formData = newData
      this.formTcp.satelliteId = newData.id
    },
  }
};
</script>
