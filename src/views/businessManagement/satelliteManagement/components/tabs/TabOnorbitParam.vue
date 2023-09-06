<template>
  <div class="on-orbit-param">
    <el-descriptions :column="1" :colon="false">
      <el-descriptions-item label="TLE编码">
        <el-input
          size="small"
          v-model="onorbitParam.tleCode"
          placeholder="请输入TLE编码"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="国内编码">
        <el-input
          size="small"
          v-model="onorbitParam.domesticCode"
          placeholder="请输入国内编码"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="轨道描述">
        <el-input
          type="textarea"
          rows="4"
          v-model="onorbitParam.orbitDescription"
          placeholder="请输入..."
        ></el-input>
      </el-descriptions-item>
    </el-descriptions>
    <div class="save">
      <el-button
        type="primary"
        size="small"
        @click="submitForm"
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
      onorbitParam: {
        tleCode: '',
        domesticCode: '',
        orbitDescription: '',
      },
    }
  },
  watch: {
    form: {
      handler(newValue) {
        if (newValue?.satelliteExpInfo?.inOrbit) {
          this.ruleForm = this.$options.data().ruleForm
          let inOrbit = newValue.satelliteExpInfo.inOrbit
          this.ruleForm = { ...this.ruleForm, ...inOrbit }
        }
      },
    },
  },
  methods: {
    submitForm() {
      this.loading = true
      let params = cloneDeep(this.form)
      params.satelliteExpInfo.inOrbit = this.ruleForm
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
.on-orbit-param {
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
