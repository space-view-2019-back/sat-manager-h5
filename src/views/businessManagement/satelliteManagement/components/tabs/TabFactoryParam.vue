<template>
  <div class="factory-param">
    <el-descriptions :column="2" :colon="false">
      <el-descriptions-item label="卫星净重">
        <el-input
          size="small"
          v-model="factoryParam.netWeight"
          placeholder="请输入卫星净重"
        >
          <i slot="suffix">Kg</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="燃料质量">
        <el-input
          size="small"
          v-model="factoryParam.fuelQuality"
          placeholder="请输入燃料质量"
        >
          <i slot="suffix">Kg</i>
        </el-input>
      </el-descriptions-item>
      <el-descriptions-item label="迎风面积">
        <el-input
          size="small"
          v-model="factoryParam.frontalArea"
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
          v-model="factoryParam.airResistanceCoefficient"
          placeholder="请输入气阻系数"
        ></el-input>
      </el-descriptions-item>
      <el-descriptions-item label="光压面积">
        <el-input
          size="small"
          v-model="factoryParam.lightPressureArea"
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
          v-model="factoryParam.lightPressureCoefficient"
          placeholder="请输入光压面积"
        ></el-input>
      </el-descriptions-item>
    </el-descriptions>
    <el-descriptions :column="1" :colon="false">
      <el-descriptions-item label="任务描述">
        <el-input
          type="textarea"
          rows="4"
          v-model="factoryParam.description"
          placeholder="请输入..."
        ></el-input>
      </el-descriptions-item>
    </el-descriptions>
    <div class="save">
      <el-button type="primary" size="small">保存</el-button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      factoryParam: {
        netWeight: '',
        fuelQuality: '',
        frontalArea: '',
        airResistanceCoefficient: '',
        lightPressureArea: '',
        lightPressureCoefficient: '',
        description: '',
      },
    }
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
