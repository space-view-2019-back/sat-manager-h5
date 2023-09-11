<template>
  <div class="factory-param">
    <el-descriptions :column="2" :colon="false">
      <el-descriptions-item label="卫星净重">
        <el-input
          size="small"
          v-model="ruleForm.satelliteWeight"
          placeholder="请输入卫星净重"
        >
          <i slot="suffix">Kg</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="燃料质量">
        <el-input size="small" v-model="ruleForm.fuelMass" placeholder="请输入燃料质量">
          <i slot="suffix">Kg</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="迎风面积">
        <el-input
          size="small"
          v-model="ruleForm.windwardArea"
          placeholder="请输入迎风面积"
        >
          <i slot="suffix">
            m
            <sup>2</sup>
          </i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="气阻系数">
        <el-input
          size="small"
          v-model="ruleForm.dragCoefficient"
          placeholder="请输入气阻系数"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="光压面积">
        <el-input
          size="small"
          v-model="ruleForm.solarPressureArea"
          placeholder="请输入光压面积"
        >
          <i slot="suffix">
            m
            <sup>2</sup>
          </i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="光压系数">
        <el-input
          size="small"
          v-model="ruleForm.solarPressureCoefficient"
          placeholder="请输入光压面积"
        ></el-input>
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions :column="1" :colon="false">
      <el-descriptions-item label="任务描述">
        <el-input
          type="textarea"
          rows="4"
          v-model="ruleForm.taskDescription"
          placeholder="请输入..."
        ></el-input>
      </el-descriptions-item>
    </el-descriptions>
    <div class="save">
      <el-button
        type="primary"
        size="small"
        @click="submitForm()"
        :loading="loading"
        v-if="auth('edit', $route, form)"
      >
        保存
      </el-button>
    </div>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'
import satelliteModel from 'api/sat-basic/SatelliteModel'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  props: {
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      loading: false,
      ruleForm: {
        satelliteWeight: '',
        fuelMass: '',
        windwardArea: '',
        dragCoefficient: '',
        solarPressureArea: '',
        solarPressureCoefficient: '',
        taskDescription: '',
      },
    }
  },
  watch: {
    form: {
      handler(newValue) {
        if (newValue?.satelliteExpInfo?.factoryParameters) {
          this.ruleForm = this.$options.data().ruleForm
          let factoryParameters = newValue.satelliteExpInfo.factoryParameters
          this.ruleForm = { ...this.ruleForm, ...factoryParameters }
        }
      },
    },
  },
  methods: {
    submitForm() {
      this.loading = true
      let params = cloneDeep(this.form)
      params.satelliteExpInfo.factoryParameters = this.ruleForm
      satelliteModel.addOrUpdateSatellite(params).then((res) => {
        if (res?.data?.status) {
          this.$message.success('保存成功')
          this.$EventBus.$emit('getData', params)
        }
        this.loading = false
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.factory-param {
  height: 100%;
  padding: 0 20px;
  ::v-deep(.el-descriptions) {
    tr {
      height: 58px;
    }
    .el-descriptions-row {
      .el-descriptions-item__label {
        align-items: center;
        font-weight: 600;
      }
    }
  }

  .el-input {
    width: 280px;
    ::v-deep(.el-input__suffix) {
      top: 6px;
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
</style>
