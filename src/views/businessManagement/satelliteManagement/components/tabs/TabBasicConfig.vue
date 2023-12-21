<template>
  <div class="basic-config">
    <el-form
      :model="ruleForm"
      :rules="rules"
      ref="ruleForm"
      label-width="166px"
      label-position="left"
    >
      <div class="el-form-row">
        <el-form-item label="卫星名称" prop="cnName">
          <el-input
            size="small"
            v-model="ruleForm.cnName"
            placeholder="请输入卫星名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="主任设计师" prop="chiefDesignerList">
          <el-select
            v-model="ruleForm.chiefDesignerList"
            placeholder="请选择主任设计师"
            size="small"
            filterable
            multiple
            :multiple-limit="6"
          >
            <el-option
              v-for="item in userList"
              :label="item.label"
              :value="item.value"
              :key="item.value"
            />
          </el-select>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="运管负责人" prop="operationsManager">
          <el-select
            v-model="ruleForm.operationsManager"
            placeholder="运管负责人"
            size="small"
            filterable
          >
            <el-option
              v-for="item in userList"
              :label="item.label"
              :value="item.value"
              :key="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="在轨寿命" prop="lifeYear">
          <el-input size="small" v-model="ruleForm.lifeYear" placeholder="在轨寿命">
            <i slot="suffix">年</i>
          </el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="发射时间(BJT)" prop="launchTime">
          <el-date-picker
            size="small"
            v-model="ruleForm.launchTime"
            type="datetime"
            placeholder="发射时间(BJT)"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="所属星座" prop="constellation">
          <el-input
            size="small"
            v-model="ruleForm.constellation"
            placeholder="请输入所属星座"
            readonly
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="卫星代号" prop="enName">
          <el-input
            size="small"
            v-model="ruleForm.enName"
            placeholder="请输入卫星代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="两行数编号" prop="catalogNumber">
          <el-input
            size="small"
            v-model="ruleForm.catalogNumber"
            placeholder="请输入两行数编号"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="轨道高度" prop="orbitHeight">
          <el-input
            size="small"
            v-model="ruleForm.orbitHeight"
            placeholder="请输入轨道高度"
          ></el-input>
        </el-form-item>
        <el-form-item label="与地面站约定卫星标识" prop="stationCatalogNumber">
          <el-input
            size="small"
            v-model="ruleForm.stationCatalogNumber"
            placeholder="请输入与地面站约定卫星标识"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="轨道倾角" prop="orbitDip">
          <el-input
            size="small"
            v-model="ruleForm.orbitDip"
            placeholder="请输入轨道倾角"
          ></el-input>
        </el-form-item>
      </div>
      <el-form-item label="可用地面站" prop="stationIdList">
        <el-select
          style="width: 100%"
          size="small"
          v-model="ruleForm.stationIdList"
          placeholder="请选择可用地面站"
          multiple
          filterable
        >
          <el-option
            v-for="item in stationOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="卫星描述" prop="description">
        <el-input
          size="small"
          v-model="ruleForm.description"
          :rows="2"
          type="textarea"
          placeholder="请输入卫星描述"
        ></el-input>
      </el-form-item>
      <div class="save">
        <el-button
          type="primary"
          size="small"
          @click="submitForm('ruleForm')"
          :loading="loading"
          v-if="auth('edit', $route, form)"
        >
          保存
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import satelliteModel from 'api/sat-basic/SatelliteModel'
import { cloneDeep } from 'lodash'
import authMixin from '@/mixins/authMixin'
import moment from 'moment'
export default {
  mixins: [authMixin],
  props: {
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    stationOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
    options: {
      type: Array,
      default: () => {
        return []
      },
    },
    userList: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {
      loading: false,
      ruleForm: {
        chiefDesignerList: [],
        operationsManager: '',
        lifeYear: '',
        transmissionTime: '',
        cnName: '',
        catalogNumber: '',
        enName: '',
        stationCatalogNumber: '',
        orbitHeight: '',
        launchTime: '',
        orbitDip: '',
        constellation: '',
        stationIdList: [],
        constellationId: '',
      },
      rules: {
        chiefDesignerList: [
          { required: true, message: '请输入主任设计师', trigger: 'change' },
        ],
        operationsManager: [
          { required: true, message: '请输入运管负责人', trigger: 'change' },
        ],
        lifeYear: [{ required: true, message: '请输入在轨寿命', trigger: 'blur' }],
        launchTime: [
          {
            required: true,
            message: '请选择发射时间(BJT)',
            trigger: 'change',
          },
        ],
        cnName: [{ required: true, message: '请输入卫星名称', trigger: 'blur' }],
        constellation: [{ required: true, message: '请输入所属星座', trigger: 'blur' }],

        enName: [{ required: true, message: '请输入卫星代号', trigger: 'blur' }],
        catalogNumber: [{ required: true, message: '请输入两行数编号', trigger: 'blur' }],

        orbitHeight: [{ required: true, message: '请输入轨道高度', trigger: 'blur' }],
        stationCatalogNumber: [
          { required: true, message: '请输入与地面站约定卫星标识', trigger: 'blur' },
        ],
        orbitDip: [
          { required: true, message: '请输入与地面站约定卫星标识', trigger: 'blur' },
        ],
        stationIdList: [
          { required: true, message: '请选择可用地面站', trigger: 'change' },
        ],
      },
    }
  },
  watch: {
    form: {
      handler(newValue) {
        this.initForm(newValue)
      },
    },
  },
  methods: {
    initForm(newValue) {
      if (!newValue) return
      this.ruleForm = this.$options.data().ruleForm
      this.ruleForm = cloneDeep({ ...this.ruleForm, ...newValue })
      this.ruleForm.constellation = this.getConstellation(this.ruleForm.constellationId)
      this.ruleForm.chiefDesignerList = this.ruleForm.chiefDesigner.split(',')
    },

    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const launchTime = moment(this.ruleForm.launchTime).format(
            'YYYY-MM-DD HH:mm:ss'
          )
          this.ruleForm.launchTime = launchTime
          this.loading = true
          satelliteModel.addOrUpdateSatellite(this.ruleForm).then((res) => {
            if (res?.data?.status) {
              this.$message.success('保存成功')
              this.$EventBus.$emit('getData', this.ruleForm)
            }
            this.loading = false
          })
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    // 获取卫星 constellationName
    getConstellation(constellationId) {
      const data = this.options?.find((v) => {
        return constellationId === v.id
      })
      return data?.constellationName
    },
  },
}
</script>

<style lang="scss" scoped>
.basic-config {
  height: 100%;
  padding: 0 20px;
  .el-form {
    margin: 0 30px 0 0;
    .el-form-row {
      display: flex;
      justify-content: space-between;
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
  .el-input {
    width: 280px;
  }
  .el-select {
    width: 280px;
    .el-input {
      width: 100%;
    }
  }
}
</style>
