<template>
  <div class="robot-config" v-show="visible">
    <el-table
      v-show="mode === 'read'"
      ref="robotTable"
      :data="robotList"
      :loading="loading"
      max-height="380"
      align="center"
    >
      <el-table-column type="index" label="序号" width="60"></el-table-column>
      <el-table-column label="机器人名称" prop="remark">
        <template slot-scope="{ row }">
          <span>{{ row.robotInfo ? row.robotInfo.remark : '' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="机器人webhook" prop="webhook">
        <template slot-scope="{ row }">
          <span>{{ row.robotInfo ? row.robotInfo.webhook : '' }}</span>
        </template>
      </el-table-column>
      >
      <el-table-column label="机器人自签signKey" prop="signKey">
        <template slot-scope="{ row }">
          <span>{{ row.robotInfo ? row.robotInfo.signKey : '' }}</span>
        </template>
      </el-table-column>
      >
      <el-table-column width="120" label="操作">
        <template slot-scope="{ row }">
          <el-button type="text" class="operate-modify" @click="updateRobot(row)">
            修改
          </el-button>
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="removeDingRobot(row)"
          >
            <el-button slot="reference" class="operate-delete" type="text">
              删除
            </el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-button
      v-show="mode === 'read'"
      class="add-robot"
      size="small"
      icon="el-icon-plus"
      @click="addRobot('add')"
    >
      新增机器人
    </el-button>
    <!-- 添加或编辑时 -->
    <el-form
      ref="robotFormRef"
      v-show="mode === 'modify' || mode === 'add'"
      :model="robotForm"
      label-width="120px"
      label-position="left"
      :rules="rules"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机器人名称" prop="remark">
            <el-input size="small" v-model="robotForm.remark"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="机器人webhook" prop="webhook" label-width="128px">
            <el-input size="small" v-model="robotForm.webhook"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机器人signKey" prop="signKey">
            <el-input size="small" v-model="robotForm.signKey"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否测试" prop="isTest" label-width="128px">
            <el-select size="small" v-model="robotForm.isTest" placeholder="是否测试">
              <el-option
                v-for="item in testOptions"
                :key="item.key"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="信息类型" prop="msgTypes">
            <el-select
              size="small"
              style="width: 100%"
              v-model="robotForm.msgTypes"
              multiple
              placeholder="信息类型"
            >
              <el-option
                v-for="item in levelOption"
                :key="item.value"
                :label="item.desc"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="save">
        <el-button size="small" @click="mode = 'read'">取消</el-button>
        <el-button type="primary" size="small" @click="addRobotFun('robotFormRef')">
          保存
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import satelliteModel from 'api/sat-basic/SatelliteModel'
import { cloneDeep } from 'lodash'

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
    robotData: {
      type: Array,
      default: () => {
        return []
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      },
    },
  },
  data() {
    return {
      mode: 'read', // read/add/modify
      formData: this.form,
      robotList: this.robotData, // 指定卫星与钉钉机器人的关联数组
      robotForm: {
        remark: '',
        webhook: '',
        signKey: '',
        msgTypes: [],
        isTest: '',
      },
      testOptions: [
        {
          key: 1,
          value: true,
          label: '测试',
        },
        {
          key: 2,
          value: false,
          label: '正式',
        },
      ], // * 默认普通信息0
      levelOption: [],
      rules: {
        remark: [{ required: true, message: '请输入机器人名称', trigger: 'blur' }],
        webhook: [{ required: true, message: '请输入机器人webhook', trigger: 'blur' }],
        signKey: [{ required: true, message: '请输入机器人signKey', trigger: 'blur' }],
        isTest: [{ required: true, message: '请选择是否测试', trigger: 'change' }],
        msgTypes: [{ required: true, message: '请选择信息类型', trigger: 'change' }],
      },
    }
  },
  watch: {
    form(newData) {
      this.formData = newData
    },
    robotData(newData) {
      this.robotList = newData
    },
  },
  created() {
    this.getMsgTypeList()
  },
  computed: {},
  methods: {
    async getMsgTypeList() {
      const res = await satelliteModel.msgTypeList()
      const {
        data: { info = [], status },
      } = res
      if (status) {
        this.levelOption = info
      }
    },
    // 新增机器人
    addRobot(mode) {
      this.mode = mode
      this.robotForm = this.$options.data().robotForm
      this.$refs.robotFormRef.resetFields()
    },
    addRobotFun(formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          const { id = null } = this.formData
          if (!this.robotForm.satelliteId) {
            this.robotForm.satelliteId = id
          }
          const params = cloneDeep(this.robotForm)
          params.msgTypes = params.msgTypes.join()
          const res = await satelliteModel.addOrUpdateRobot(params)
          const { data } = res
          if (data.status) {
            this.$message.success('成功')
            this.$EventBus.$emit('getRobotDetail', id)
            this.mode = 'read'
          }
        } else {
          console.log('error submit!!')
        }
      })
    },
    // 修改机器人addAssociated
    updateRobot(row) {
      this.$refs.robotFormRef.clearValidate()
      const data = cloneDeep(row.robotInfo)
      data.msgTypes = data.msgTypes
        .split(',')
        .map(Number)
        .filter((v) => v)
      this.robotForm = data
      this.mode = 'modify'
    },
    // 删除机器人
    async removeDingRobot(row) {
      const { id: rRobotId } = row
      const res = await satelliteModel.removeDingRobot(rRobotId)
      const {
        data: { status },
      } = res
      if (status) {
        this.$message.success('删除成功')
        const { id = null } = this.formData
        this.$EventBus.$emit('getRobotDetail', id)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.robot-config {
  height: 100%;
  padding: 0 20px;
  .el-form {
    margin: 0 30px 0 0;
    ::v-deep(.el-form-item__label) {
      font-weight: 600;
    }
    .el-input {
      width: 280px;
    }
    .el-select {
      width: 280px;
      .el-input {
        width: 100%;
      }
    }
    .save {
      text-align: right;
      margin-top: 24px;
      .el-button {
        width: 75px;
      }
    }
  }
  ::v-deep .operate-modify {
    color: #1890ff;
  }
  .operate-delete {
    color: #e34d59;
    margin-left: 8px;
  }
  .add-robot {
    margin-top: 18px;
  }
}
</style>
