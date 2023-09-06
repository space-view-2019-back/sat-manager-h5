<template>
  <div class="track-control-param">
    <el-descriptions :column="2" :colon="false">
      <el-descriptions-item label="推力F">
        <el-input size="small" v-model="ruleForm.thrust" placeholder="请输入推力F">
          <i slot="suffix">mN</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="推进连续工作时长">
        <el-input
          size="small"
          v-model="ruleForm.continuousOperationTime"
          placeholder="请输入推进连续工作时长"
        >
          <i slot="prefix">≤</i>
          <i slot="suffix">s</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="可变轨能力Δa">
        <el-input
          size="small"
          v-model="ruleForm.variableOrbitCapability"
          placeholder="请输入可变轨能力Δa"
        >
          <i slot="suffix">m/轨</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="每轨可提供ΔI">
        <el-input
          size="small"
          v-model="ruleForm.numberOfPropulsion"
          placeholder="请输入每轨可提供ΔI"
        >
          <i slot="suffix">Ns/轨</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="剩余总冲">
        <el-input
          size="small"
          v-model="ruleForm.remainingImpulse"
          placeholder="请输入剩余总冲"
        >
          <i slot="suffix">Ns</i>
        </el-input>
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions :column="1" :colon="false">
      <el-descriptions-item label="备注">
        <el-input
          type="textarea"
          rows="4"
          v-model="ruleForm.remark"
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
        thrust: '',
        continuousOperationTime: '',
        variableOrbitCapability: '',
        numberOfPropulsion: '',
        remainingImpulse: '',
        remark: '',
      },
    }
  },
  watch: {
    form: {
      handler(newValue) {
        if (newValue?.satelliteExpInfo?.orbitControl) {
          this.ruleForm = this.$options.data().ruleForm
          let orbitControl = newValue.satelliteExpInfo.orbitControl
          this.ruleForm = { ...this.ruleForm, ...orbitControl }
        }
      },
    },
  },
  methods: {
    submitForm() {
      this.loading = true
      let params = cloneDeep(this.form)
      params.satelliteExpInfo.orbitControl = this.ruleForm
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
.track-control-param {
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
        width: 112px;
      }
    }
  }

  .el-input {
    width: 280px;
    ::v-deep(.el-input__suffix),
    ::v-deep(.el-input__prefix) {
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
