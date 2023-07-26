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
        <el-form-item label="卫星名称" prop="name" label-width="115px">
          <el-input
            size="small"
            v-model="ruleForm.name"
            placeholder="请输入卫星名称"
          ></el-input>
        </el-form-item>
        <el-form-item label="主任设计师" prop="chiefDesigner">
          <el-input
            size="small"
            v-model="ruleForm.chiefDesigner"
            placeholder="主任设计师"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="运管负责人" prop="operationsManager" label-width="115px">
          <el-input
            size="small"
            v-model="ruleForm.operationsManager"
            placeholder="运管负责人"
          ></el-input>
        </el-form-item>
        <el-form-item label="在轨寿命" prop="onOrbitLife">
          <el-input size="small" v-model="ruleForm.onOrbitLife" placeholder="在轨寿命">
            <i slot="suffix">年</i>
          </el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="发射时间(BJT)" prop="launchTime" label-width="115px">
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
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="卫星代号" prop="code" label-width="115px">
          <el-input
            size="small"
            v-model="ruleForm.code"
            placeholder="请输入卫星代号"
          ></el-input>
        </el-form-item>
        <el-form-item label="两行数编号" prop="num">
          <el-input
            size="small"
            v-model="ruleForm.num"
            placeholder="请输入两行数编号"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="轨道高度" prop="height" label-width="115px">
          <el-input
            size="small"
            v-model="ruleForm.height"
            placeholder="请输入轨道高度"
          ></el-input>
        </el-form-item>
        <el-form-item label="与地面站约定卫星标识" prop="mark">
          <el-input
            size="small"
            v-model="ruleForm.mark"
            placeholder="请输入与地面站约定卫星标识"
          ></el-input>
        </el-form-item>
      </div>
      <div class="el-form-row">
        <el-form-item label="轨道倾角" prop="orbitalInclination" label-width="115px">
          <el-input
            size="small"
            v-model="ruleForm.orbitalInclination"
            placeholder="请输入轨道倾角"
          ></el-input>
        </el-form-item>
      </div>
      <el-form-item label="可用地面站" prop="station" label-width="115px">
        <el-select
          size="small"
          v-model="ruleForm.station"
          placeholder="请选择可用地面站"
          multiple
        >
          <el-option label="地面站一" value="1"></el-option>
          <el-option label="地面站二" value="2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="卫星描述" prop="description" label-width="115px">
        <el-input
          size="small"
          v-model="ruleForm.description"
          :rows="2"
          type="textarea"
          placeholder="请输入卫星描述"
        ></el-input>
      </el-form-item>
      <div class="save">
        <el-button type="primary" size="small" @click="submitForm('ruleForm')">
          保存
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
export default {
  data() {
    return {
      ruleForm: {
        chiefDesigner: '',
        operationsManager: '',
        onOrbitLife: '',
        transmissionTime: '',
        name: '',
        num: '',
        code: '',
        mark: '',
        height: '',
        launchTime: '',
        orbitalInclination: '',
        constellation: '',
        station: [],
      },
      rules: {
        chiefDesigner: [{ required: true, message: '请输入主任设计师', trigger: 'blur' }],
        operationsManager: [
          { required: true, message: '请输入运管负责人', trigger: 'blur' },
        ],
        onOrbitLife: [{ required: true, message: '请输入在轨寿命', trigger: 'blur' }],
        launchTime: [
          {
            required: true,
            type: 'date',
            message: '请选择发射时间(BJT)',
            trigger: 'change',
          },
        ],
        name: [{ required: true, message: '请输入卫星名称', trigger: 'blur' }],
        constellation: [{ required: true, message: '请输入所属星座', trigger: 'blur' }],

        code: [{ required: true, message: '请输入卫星代号', trigger: 'blur' }],
        num: [{ required: true, message: '请输入两行数编号', trigger: 'blur' }],

        height: [{ required: true, message: '请输入轨道高度', trigger: 'blur' }],
        mark: [
          { required: true, message: '请输入与地面站约定卫星标识', trigger: 'blur' },
        ],
        orbitalInclination: [
          { required: true, message: '请输入与地面站约定卫星标识', trigger: 'blur' },
        ],
        station: [{ required: true, message: '请选择可用地面站', trigger: 'change' }],
      },
    }
  },
  methods: {
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          alert('submit!')
        } else {
          console.log('error submit!!')
          return false
        }
      })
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
    width: 100%;
    .el-input {
      width: 100%;
    }
  }
}
</style>
