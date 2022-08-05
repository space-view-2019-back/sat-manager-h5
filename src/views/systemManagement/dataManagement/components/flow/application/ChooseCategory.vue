<template>
  <div class="category-container">
    <div class="interpretation-type">
      <div class="interpretation-type-title">
        判读类型
      </div>
      <el-radio-group v-model="interpretationRadio">
        <el-radio :label="1">指令前后判</el-radio>
        <el-radio :label="2">卫星健康判读</el-radio>
      </el-radio-group>
    </div>
    <div class="detail-type">
      <div class="detail-type-title">
        详细分类
      </div>
      <el-radio-group v-model="detailRadio">
        <el-radio :label="1">参数判读报警</el-radio>
        <el-radio :label="2">故障诊断处置</el-radio>
      </el-radio-group>
    </div>
    <div class="instruction-search">
      <el-input
        placeholder="搜索指令"
        prefix-icon="el-icon-search"
        v-model="instructionValue">
      </el-input>
    </div>
    <div class="instruction-select">
      <el-tabs tab-position="left" style="height: 300px;">
        <el-tab-pane v-for="item in 5" :label="'指令分类'+item" :key="item">
          <span>{{ '指令分类' + item + '---xxx' }}</span>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      interpretationRadio: 1,
      detailRadio: 1,
      instructionValue: '',
    }
  },
  computed: {
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {

  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.category-container {
  .interpretation-type,
  .detail-type {
    margin-bottom: 22px;
    &-title {
      font-size: 20px;
      margin-bottom: 8px;
    }
    .el-radio-group {
      display: flex;
      flex-direction: column;
      .el-radio {
        margin: 6px;
      }
    }
  }
  // 指令搜索
    .instruction-search {
      margin: 10px 10px 18px;
      .el-input__inner {
        border-radius:8px;
      }
    }
}
</style>
