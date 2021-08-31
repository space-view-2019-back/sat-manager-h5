<template>
  <div>
    <el-dialog
      :title="title"
      :visible.sync="isVisible"
      :width="width"
      :before-close="handleClose"
    >
      <div>
        <el-form ref="formData" label-position="top" label-width="100px" :rules="rules" :model="formData">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="卫星名称" prop="cnName">
                <el-input v-model="formData.cnName"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="卫星代号" prop="alias">
                <el-input v-model="formData.alias"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="轨道高度" prop="orbitHeight">
                <el-input v-model="formData.orbitHeight"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="轨道倾角" prop="orbitDip">
                <el-input v-model="formData.orbitDip"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="两行数编号" prop="catalogNumber">
                <el-input v-model="formData.catalogNumber"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="与地面站约定卫星标识" prop="stationCatalogNumber">
                <el-input v-model="formData.stationCatalogNumber"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="发射时间" required>
                <el-date-picker
                  v-model="formData.launchTime"
                  type="datetime"
                  value-format="yyyy-MM-dd hh:mm:ss"
                  placeholder="选择日期时间">
                </el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="所属星座" required>
                <el-select v-model="formData.constellationId" clearable placeholder="请选择">
                  <el-option
                    v-for="item in options"
                    :key="item.id"
                    :label="item.constellationName"
                    :value="item.id"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="可用地面站：" required>
                <el-select v-model="formData.stationIdList" multiple collapse-tags clearable placeholder="请选择地面站">
                  <el-option
                    v-for="item in stationOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                    :disabled="item.disabled"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item><h3>机器人配置</h3></el-form-item>
          <el-form-item>
            <el-table ref="robotTable" :data="robotList" :loading="loading" @selection-change="handleSelectionChange">
              <el-table-column prop="remark" label="机器人名称"/>
              <el-table-column prop="webhook" label="机器人webhook"/>
              <el-table-column prop="signKey" label="机器人自签signKey"/>
              <el-table-column type="selection" label="选择" width="55"/>
            </el-table>
            <span class="add-robot" @click="visible = true">
              ＋新增机器人
            </span>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="$emit('update:isVisible',false)">取 消</el-button>
        <el-button type="primary" @click="saveChange">确 定</el-button>
      </span>
    </el-dialog>
    <!--机器人信息-->
    <el-dialog title="机器人信息" :visible.sync="visible">
      <el-form label-width="120px" :model="robotForm">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="机器人名称" required>
              <el-input v-model="robotForm.remark"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机器人webhook" required>
              <el-input v-model="robotForm.webhook"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="机器人signKey" required>
              <el-input v-model="robotForm.signKey"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否测试" required>
              <el-select v-model="robotForm.isTest" placeholder="是否测试">
                <el-option
                  v-for="item in testOptions"
                  :key="item.key"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="信息类型" required>
              <el-select v-model="robotForm.level" placeholder="信息类型">
                <el-option
                  v-for="item in levelOption"
                  :key="item.key"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="addRobotFun">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import satelliteModel from 'api/sat-satellite/SatelliteModel'

export default {
  name: 'Modal',
  props: {
    width: {
      type: String,
      default: () => {
        return '60%'
      }
    },
    stationOptions: {
      type: Array,
      default: () => {
        return []
      }
    },
    options: {
      type: Array,
      default: () => {
        return []
      }
    },
    title: {
      type: String,
      default: () => {
        return '卫星信息'
      }
    },
    isVisible: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    robotData: {
      type: Array,
      default: () => {
        return []
      }
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    }
  },
  data () {
    return {
      rules: {
        cnName: [{ required: true, message: '请输入卫星名称', trigger: 'blur' }],
        alias: [{ required: true, message: '请输入卫星代号', trigger: 'blur' }],
        orbitHeight: [{ required: true, message: '请输入轨道高度', trigger: 'blur' }],
        orbitDip: [{ required: true, message: '请输入轨道倾角', trigger: 'blur' }],
        catalogNumber: [{ required: true, message: '请输入两行数编号', trigger: 'blur' }],
        stationCatalogNumber: [{ required: true, message: '请输入与地面站约定卫星标识', trigger: 'blur' }]
      },
      formData: this.form,
      visible: false,
      robotForm: {},
      testOptions: [
        {
          key: 1,
          value: true,
          label: '测试'
        },
        {
          key: 2,
          value: false,
          label: '正式'
        }
      ],
      // * 默认普通信息0
      // * 紧急信息1 ，需要@相关负责人
      levelOption: [
        {
          key: 0,
          value: 0,
          label: '普通信息'
        },
        {
          key: 1,
          value: 1,
          label: '紧急信息'
        }
      ],
      robotList: this.robotData,
      // 指定卫星与钉钉机器人的关联数组
      satelliteAsRobot: []
    }
  },
  watch: {
    form (newData) {
      this.formData = newData
    },
    robotData (newData) {
      this.robotList = newData
      this.$nextTick(() => {
        this.setCheckSelection()
      })
    }
  },
  methods: {
    handleClose (done) {
      if (this.option) {
        this.$confirm('输入未保存，是否退出？')
          .then(_ => {
            this.$emit('update:isVisible', false)
          })
          .catch(_ => {
          })
      } else {
        this.$emit('update:isVisible', false)
      }
    },
    saveChange () {
      this.$refs.formData.validate(valid => {
        if (valid) {
          this.$emit('sonEvent', 'save', this.satelliteAsRobot)
        }
      })
    },
    // 多选
    handleSelectionChange (e) {
      const arr = []
      e.forEach(v => {
        const { id: dingRobotId } = v
        const data = {
          dingRobotId
        }
        arr.push(data)
      })
      this.satelliteAsRobot = arr
      this.$emit('sonEvent', 'satelliteAsRobot', arr)
    },
    // 设置机器人多选框
    setCheckSelection () {
      this.robotList.forEach(v => {
        if (v.isBindSatellite) {
          this.$nextTick(() => {
            this.$refs.robotTable?.toggleRowSelection(v)
          })
        }
      })
    },
    // 新增机器人
    async addRobotFun () {
      const res = await satelliteModel.addOrUpdateRobot(this.robotForm)
      const { data } = res
      if (data.status) {
        this.visible = false
        this.$emit('sonEvent', 'getRobot', null)
      }
    }
  }
}
</script>

<style scoped>
.add-robot {
  margin: 20px 0;
  display: block;
  text-align: center;
  line-height: 32px;
  cursor: pointer;
  box-shadow: 0 0 1px 1px #D9D9D9;
  border: 1px dashed #D9D9D9;
  border-radius: 5px;
}
</style>
