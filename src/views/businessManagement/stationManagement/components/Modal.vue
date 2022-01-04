<template>
  <el-dialog :title="title" :visible.sync="isVisible" :width="width" :before-close="handleClose">
    <el-form ref="form" :rules="rules" :model="formData" label-width="120px">
      <el-row>
        <el-col :span="12">
          <el-form-item label="地面站名称" prop="name">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="标识">
            <el-input v-model="formData.bitMark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="经度" prop="longitude">
            <el-input v-model="formData.longitude"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="纬度" prop="latitude">
            <el-input v-model="formData.latitude"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="运营商" required>
            <el-select style="width: 100%" v-model="formData.providerId" clearable placeholder="请选择运营商">
              <el-option
                v-for="item in providerList"
                :key="item.id"
                :label="item.name"
                :value="item.id">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="负责人" prop="manager">
            <el-input v-model="formData.manager"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="地面站描述">
            <el-input v-model="formData.description"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="负责人联系方式" required>
            <el-input v-model="formData.managerMobile"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="高程(m)" prop="altitude">
            <el-input v-model="formData.altitude"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="天线口径(m)" prop="antennaAperture">
            <el-input v-model="formData.antennaAperture"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-form-item label="自定义参数" required>
          <el-button @click="addItemFun" size="small">
            新增参数
          </el-button>
        </el-form-item>
      </el-row>
      <template v-for="(item, index) in formData.stationDetails">
        <div :key="index">
          <el-form-item>
            <span class="el-form-item__label">参数{{ index + 1 }}:</span>
            <el-button type="text" @click="delItem(index)">删 除</el-button>
          </el-form-item>
          <el-row>
            <el-col :span="12">
              <el-form-item label="最低仰角(°)" :prop="'stationDetails.' + index + '.minElevation'" :rules="rules.minElevation">
                <el-input v-model="item.minElevation"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="最高仰角(°)" :prop="'stationDetails.' + index + '.maxElevation'" :rules="rules.maxElevation">
                <el-input v-model="item.maxElevation"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="频段" :prop="'stationDetails.' + index + '.frequencyChannel'" :rules="rules.frequencyChannel">
                <el-input v-model="item.frequencyChannel"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="功能" :prop="'stationDetails.' + index + '.function'" :rules="rules.function">
                <el-input v-model="item.function"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </template>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="$emit('update:isVisible', false)">取 消</el-button>
      <el-button type="primary" @click="saveFun">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { isNumber, trim } from 'lodash'

export default {
  name: 'groundModal',
  props: {
    width: {
      type: String,
      default: () => {
        return '60%'
      }
    },
    title: {
      type: String,
      default: () => {
        return 'title'
      }
    },
    isVisible: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    },
    providerList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data () {
    const checkLong = (rule, value, callback) => {
      if (!value) {
        callback(new Error('不能为空'))
      } else {
        callback()
      }
    }
    const roleValid = (rule, value, callback) => {
      if (value && trim(value).length > 0) {
        callback()
      } else {
        callback(new Error('必填项'))
      }
    }
    return {
      formData: this.form,
      rules: {
        name: [{
          required: true,
          message: '请输入地面站名称',
          trigger: 'blur'
        }],
        longitude: [{
          required: true,
          validator: checkLong,
          trigger: 'blur'
        }],
        latitude: [{
          required: true,
          validator: checkLong,
          trigger: 'blur'
        }],
        manager: [{
          required: true,
          message: '请输入负责人',
          trigger: 'blur'
        }],
        altitude: [{
          required: true,
          message: '请输入高程',
          trigger: 'blur'
        }],
        antennaAperture: [{
          required: true,
          message: '请输入天线口径',
          trigger: 'blur'
        }],
        minElevation: [{
          validator: roleValid,
          required: true,
          trigger: ['blur', 'change']
        }],
        maxElevation: [{
          validator: roleValid,
          required: true,
          trigger: ['blur', 'change']
        }],
        frequencyChannel: [{
          validator: roleValid,
          required: true,
          trigger: ['blur', 'change']
        }],
        function: [{
          validator: roleValid,
          required: true,
          trigger: ['blur', 'change']
        }]
      }
    }
  },
  // 监控数据变化
  watch: {
    form (newData) {
      this.formData = newData
    }
  },
  methods: {
    handleClose (done) {
      if (this.option) {
        this.$confirm('输入未保存，是否退出？')
          .then(_ => {
            this.$refs.form.resetFields()
            this.$emit('update:isVisible', false)
          })
          .catch(_ => {
          })
      } else {
        this.$refs.form.resetFields()
        this.$emit('update:isVisible', false)
      }
    },
    // 新增参数
    addItemFun () {
      let { stationDetails, id = null } = this.formData
      if (!stationDetails || !Array.isArray(stationDetails)) {
        stationDetails = []
      }
      const tableObj = {
        // antennaAperture: null,
        minElevation: null,
        maxElevation: null,
        frequencyChannel: null,
        function: null
        // stationDetails: null
      }
      if (id) tableObj.stationId = id
      stationDetails.push(tableObj)
      this.$set(this.formData, 'stationDetails', stationDetails)
    },
    // 删除自定义参数
    delItem (index) {
      let { stationDetails } = this.formData
      if (Array.isArray(stationDetails)) {
        stationDetails.splice(index, 1)
      }
    },
    saveFun () {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.$emit('sonEvent', 'save')
        }
      })
    }
  }
}
</script>

<style scoped>

</style>
