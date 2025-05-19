<template>
  <div class="on-orbit-param">
    <div class="update-time">平根数据更新时间：{{ lastMeanOrbit?.updateAt }}</div>
    <el-descriptions :column="2" :colon="false">
      <el-descriptions-item label="TLE编码">
        <el-input
          size="small"
          v-model="ruleForm.tleCode"
          placeholder="请输入TLE编码"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="降交点地方时">
        <el-input size="small" :value="lastMeanOrbit?.localTimeDn" readonly></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="国内编码">
        <el-input
          size="small"
          v-model="ruleForm.domesticCode"
          placeholder="请输入国内编码"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="平轨道倾角">
        <el-input size="small" :value="lastMeanOrbit?.inclination" readonly>
          <i slot="suffix"> deg </i>
        </el-input>
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions :column="2" :colon="false">
      <el-descriptions-item label="轨道描述">
        <el-input
          type="textarea"
          rows="4"
          style="width: 90%"
          v-model="ruleForm.orbitDescription"
          placeholder="请输入..."
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="轨道平均高度">
        <el-input size="small" :value="lastMeanOrbit?.sma" readonly>
          <i slot="suffix"> km </i>
        </el-input>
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
import OrbitModel from 'api/sat-space-dynamics/OrbitModel'

export default {
  mixins: [authMixin],
  props: {
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      loading: false,
      lastMeanOrbit: null,
      ruleForm: {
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
    visible: {
      handler(newValue) {
        this.lastMeanOrbit = null
        if (newValue) {
          this.onTabActive()
        }
      },
      immediate: true,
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
    async onTabActive() {
      const { data } = await OrbitModel.lastMeanOrbit([this.form.id])
      if (data?.status) {
        this.lastMeanOrbit = data.info
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.on-orbit-param {
  height: 100%;
  padding: 0 20px;
  .update-time {
    font-size: 14px;
    color: #5c5f62;
    margin-bottom: 12px;
  }
  ::v-deep(.el-descriptions) {
    tr {
      height: 58px;
    }
    .el-descriptions-row {
      .el-descriptions-item__label {
        align-items: center;
        font-weight: 600;
        width: 100px;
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
