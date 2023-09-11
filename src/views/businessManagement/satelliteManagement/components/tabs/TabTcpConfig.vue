<template>
  <div class="tcp-config" v-show="visible">
    <!-- 已配置tcp列表 -->
    <el-table
      v-show="mode === 'read'"
      ref="tcpTable"
      :data="tcpList"
      v-loading="loading"
      max-height="380"
    >
      <el-table-column type="index" label="序号" width="60"></el-table-column>
      <el-table-column label="使用类型" prop="type">
        <template slot-scope="{ row }">
          <span>{{ typeKeyVal[row.type] }}</span>
        </template>
      </el-table-column>
      <el-table-column label="供应商" prop="providerId">
        <template slot-scope="{ row }">
          <span>{{ providerKeyVal[row.providerId] }}</span>
        </template>
      </el-table-column>
      <el-table-column label="IP" prop="host">
        <template slot-scope="{ row }">
          <span>{{ row.host }}</span>
        </template>
      </el-table-column>
      <el-table-column label="端口号" prop="port">
        <template slot-scope="{ row }">
          <span>{{ row.port }}</span>
        </template>
      </el-table-column>
      <el-table-column label="连接名" prop="name">
        <template slot-scope="{ row }">
          <span>{{ row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column label="数据协议类型" prop="dataType" width="106">
        <template slot-scope="{ row }">
          {{ getDataType(row) }}
        </template>
      </el-table-column>
      <el-table-column label="是否为测试tcp" prop="isTest" width="110">
        <template slot-scope="{ row }">
          <el-tag :type="row.isTest ? 'success' : 'info'">
            {{ row.isTest ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否为服务端" prop="isServer" width="106">
        <template slot-scope="{ row }">
          <el-tag :type="row.isServer ? 'success' : 'info'">
            {{ row.isServer ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="是否禁用" prop="isDisable">
        <template slot-scope="{ row }">
          <el-tag :type="row.isDisable ? 'success' : 'info'">
            {{ row.isDisable ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column width="120" label="操作">
        <template slot-scope="{ row }">
          <el-button type="text" @click="updateTcp(row)">修改</el-button>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="removeTcp(row.id)"
          >
            <el-button slot="reference" type="text" style="margin-left: 5px">
              删除
            </el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-button
      v-show="mode === 'read'"
      class="add-tcp"
      size="small"
      icon="el-icon-plus"
      @click="addOrModify('add')"
    >
      添加TCP配置
    </el-button>
    <!-- 添加或编辑时 -->
    <div v-if="mode === 'modify' || mode === 'add'" style="margin-bottom: 16px">
      <span>当前状态：</span>
      <el-tag
        size="small"
        style="padding: 0 24px"
        :type="mode === 'modify' ? 'default' : 'success'"
      >
        {{ mode === 'modify' ? '更新' : '新增' }}
      </el-tag>
    </div>
    <el-form
      :model="formTcp"
      :rules="rules"
      ref="formTcp"
      label-width="108px"
      label-position="left"
      v-show="mode === 'modify' || mode === 'add'"
    >
      <div class="el-form-row">
        <el-form-item label="卫星名称">
          <el-input
            size="small"
            :value="formData.cnName"
            disabled
            placeholder="卫星名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="连接名" prop="name">
          <el-input size="small" v-model="formTcp.name"></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="使用类型" prop="type">
          <el-select
            size="small"
            v-model="formTcp.type"
            @change="changeType"
            style="width: 280px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="卫星标识" prop="catalogNumber">
          <el-input
            size="small"
            v-model="formTcp.catalogNumber"
            placeholder="卫星标识"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="供应商" prop="providerId">
          <el-select
            size="small"
            style="width: 280px"
            v-model="formTcp.providerId"
            @change="changeProviderId"
            placeholder="请选择供应商"
          >
            <el-option
              v-for="item in providerOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="TCP描述">
          <el-input
            size="small"
            v-model="formTcp.tcpDesc"
            placeholder="TCP描述"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="IP" prop="host">
          <el-input size="small" v-model="formTcp.host" placeholder="请输入IP"></el-input>
        </el-form-item>
        <el-form-item label="是否禁用" required>
          <el-switch v-model="formTcp.isDisable"></el-switch>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="端口号" prop="port">
          <el-input
            size="small"
            v-model.number="formTcp.port"
            placeholder="端口号"
          ></el-input>
        </el-form-item>
        <el-form-item label="是否为服务端" required>
          <el-switch v-model="formTcp.isServer"></el-switch>
        </el-form-item>
      </div>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="数据协议类型" prop="dataType">
            <el-select
              size="small"
              v-model="formTcp.dataType"
              placeholder="请选择数据协议类型"
              style="width: 280px"
            >
              <el-option
                v-for="item in dataTypeOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="7" v-if="formTcp.dataType === 1" key="guide">
          <el-form-item label="引导头" prop="guide" label-width="80">
            <el-input
              size="small"
              style="width: 200px"
              v-model="formTcp.guide"
              clearable
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="7" v-if="formTcp.dataType === 1" key="telemLength">
          <el-form-item label="遥测帧长度(字节)" prop="telemLength" label-width="180px">
            <el-input
              size="small"
              v-model.number="formTcp.telemLength"
              clearable
              style="width: 200px"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8" v-if="formTcp.dataType === 4" key="secretKey">
          <el-form-item label="密钥（加密方式XorForHex）" label-width="200px">
            <el-input size="small" v-model="formTcp.secretKey" clearable></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="save">
        <el-button size="small" @click="mode = 'read'">取消</el-button>
        <el-button
          :type="mode === 'add' ? 'success' : 'primary'"
          size="small"
          @click="submitForm('formTcp')"
        >
          {{ mode === 'add' ? '新增' : '更新' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'
import TcpServerModel from 'api/sat-information/TcpServerModel'
import { validateIp } from 'utils/validate'

export default {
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
    providerOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  watch: {
    form: {
      handler(newValue) {
        this.formData = newValue
        this.formTcp.satelliteId = newValue.id
        this.getTcpListBySatelliteId(this.formTcp.satelliteId)
      },
      deep: true,
      immediate: true,
    },
    providerOptions: {
      handler(newValue) {
        newValue?.forEach((item) => {
          this.providerKeyVal[item.id] = item.name
        })
      },
      deep: true,
      immediate: true,
    },
  },
  data() {
    const rulesTcp = {
      name: [
        {
          required: true,
          message: '请输入名称',
          trigger: 'blur',
        },
      ],
      providerId: [
        {
          required: true,
          message: '请选择供应商',
          trigger: 'change',
        },
      ],
      host: [
        {
          required: true,
          validator: validateIp,
          trigger: 'blur',
        },
      ],
      port: [
        {
          required: true,
          message: '请输入端口号',
          trigger: 'blur',
        },
        {
          type: 'number',
          message: '端口号必须为数字',
        },
      ],
      type: [
        {
          required: true,
          message: '请选择使用类型',
          trigger: 'change',
        },
      ],
      dataType: [
        {
          required: true,
          message: '请选择数据协议类型',
          trigger: 'change',
        },
      ],
      guide: [
        {
          required: true,
          message: '请输入引导头',
          trigger: 'blur',
        },
      ],
      telemLength: [
        {
          required: true,
          message: '请输入遥测帧长度',
          trigger: 'blur',
        },
        {
          type: 'number',
          message: '遥测帧长度必须为数字',
        },
      ],
    }
    return {
      loading: false,
      mode: 'read', // read/add/modify
      //父级表单
      formData: this.form,
      formTcp: {
        satelliteId: '',
        providerId: '',
        name: '',
        host: '',
        port: '',
        isDisable: false,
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
      rules: rulesTcp,
      //tcp配置列表
      tcpList: [],
      //使用类型
      typeOptions: [
        {
          id: 1,
          name: '遥测帧接收',
        },
        {
          id: 2,
          name: '指令发送',
        },
        {
          id: 3,
          name: '实时数传接收',
        },
      ],
      dataTypeOptions: [
        {
          id: 1,
          name: '直连',
        },
        {
          id: 3,
          name: '运营商协议',
        },
        {
          id: 4,
          name: '运营商协议-加密',
        },
      ],
      typeKeyVal: {
        1: '遥测帧接收',
        2: '指令发送',
        3: '实时数传接收',
      },
      //供应商键值对
      providerKeyVal: {},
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
    getTcpListBySatelliteId(satelliteId) {
      if (!satelliteId) return
      this.loading = true
      TcpServerModel.listTcpServer(satelliteId)
        .then((res) => {
          const {
            status,
            data: { info },
          } = res
          if (status === 200) this.tcpList = info
        })
        .finally(() => {
          this.loading = false
        })
    },

    // 添加或编辑TCP配置
    addOrModify(mode) {
      this.mode = mode
      if (mode === 'add') {
        this.formTcp = this.$options.data().formTcp
        this.$nextTick(() => {
          this.$refs.formTcp?.clearValidate()
        })
      } else if (mode === 'modify') {
      }
    },
    //根据使用类型和供应商过滤tcp
    filterTcp(tcpList) {
      const currentTcp = tcpList.filter((item) => {
        return (
          item.type == this.formTcp.type && item.providerId == this.formTcp.providerId
        )
      })
      if (!!currentTcp[0]?.id) {
        //更新状态
        this.mode = 'modify'
        this.formTcp = cloneDeep(currentTcp[0])
        let [preDataHandle, postDataHandle] = this.formTcp.dataHandle?.split('_')
        if (this.formTcp.dataType === 1) {
          this.formTcp.guide = preDataHandle
          this.formTcp.telemLength = Number(postDataHandle)
        } else if (this.formTcp.dataType === 4) {
          this.formTcp.secretKey = postDataHandle
        }
        this.$nextTick(() => {
          this.$refs.formTcp?.clearValidate()
        })
      } else {
        //新增状态
        delete this.formTcp.id
        this.mode = 'add'
        this.formTcp.satelliteId = this.formData.id
      }
    },
    //修改Tcp
    updateTcp(row) {
      this.formTcp = Object.assign(this.formTcp, cloneDeep(row))
      this.mode = 'modify'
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
    async removeTcp(id) {
      const {
        data: { status },
      } = await TcpServerModel.removeTcpServe(id)
      if (status) {
        this.$message.success('删除成功!')
        this.getTcpListBySatelliteId(this.formTcp.satelliteId)
      } else {
        this.$message.error('删除失败!')
      }
    },
    //修改使用类型
    changeType() {
      this.filterTcp(this.tcpList)
    },
    //修改供应商
    changeProviderId() {
      this.filterTcp(this.tcpList)
    },
    submitForm(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          if (this.formTcp.dataType === 1) {
            this.formTcp.dataHandle = this.formTcp.guide + '_' + this.formTcp.telemLength
          } else if (this.formTcp.dataType === 4) {
            this.formTcp.dataHandle = 'XorForHex_' + this.formTcp.secretKey
          } else {
            this.formTcp.dataHandle = ''
          }
          const {
            data: { status },
          } = await TcpServerModel.addOrUpdateTcpServe(this.formTcp)
          if (status) {
            this.getTcpListBySatelliteId(this.formTcp.satelliteId)
            this.$message.success(this.mode === 'modify' ? '更新成功!' : '新增成功!')
            this.mode = 'read'
          } else {
            this.$message.error(this.mode === 'modify' ? '更新失败!' : '新增失败!')
          }
        } else {
          return false
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.tcp-config {
  height: 100%;
  padding: 0 20px;
  .el-form {
    margin: 0 30px 0 0;
    .el-form-row {
      display: flex;
      justify-content: space-between;
      .el-switch {
        width: 280px;
      }
    }
    ::v-deep(.el-form-item__label) {
      font-weight: 600;
    }
    .save {
      text-align: right;
      margin-top: 24px;
      .el-button {
        width: 75px;
      }
    }
  }
  .add-tcp {
    margin-top: 18px;
  }
  .el-input {
    width: 280px;
  }
  .el-select {
    width: 100%;
    .el-input {
      width: 100%;
    }
  }
}
</style>
