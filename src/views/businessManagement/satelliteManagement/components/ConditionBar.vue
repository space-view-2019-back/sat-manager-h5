<template>
  <div class="condition-bar">
    <div class="condition-bar-left">
      <div class="put-item">
        <span class="put-title">星座筛选：</span>
        <el-select
          @change="changeSatellite"
          size="small"
          v-model="query.constellationId"
          clearable
          placeholder="请选择"
        >
          <el-option
            v-for="item in options"
            :key="item.id"
            :label="item.constellationName"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
      <div class="put-item">
        <span class="put-title">卫星查找：</span>
        <el-input
          @input="inputCnName"
          size="small"
          v-model="query.cnName"
          placeholder="请输入卫星名称"
          clearable
        ></el-input>
      </div>
    </div>
    <div class="condition-bar-right">
      <el-button type="primary" size="small" @click="$emit('sonEvent', 'raanConfigList')">
        卫星构型配置列表
      </el-button>
      <el-button type="primary" size="small" @click="$emit('sonEvent', 'meanOrbitList')">
        平根轨道列表
      </el-button>
      <el-button
        type="primary"
        size="small"
        @click="$emit('sonEvent', 'relativeRelation')"
      >
        星间相对关系图
      </el-button>
      <!-- <el-button
        disabled
        size="small"
        icon="el-icon-plus"
        @click="$emit('sonEvent', 'add')"
      >
        添加
      </el-button> -->
    </div>
  </div>
</template>
<script>
export default {
  props: {
    options: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {
      query: {
        constellationId: '',
        cnName: '',
      },
      timer: null,
    }
  },
  methods: {
    changeSatellite() {
      this.$emit('sonEvent', 'query', this.query)
    },
    inputCnName() {
      // 防抖
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.$emit('sonEvent', 'queryBySatelliteName', {
          constellationId: this.query.constellationId,
          cnName: this.query.cnName.trim(),
        })
      }, 200)
    },
  },
}
</script>
<style scoped lang="scss">
.condition-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 40px);
  padding: 0 20px;
  height: 80px;
  border-bottom: 1px solid #d9d9d9;
  margin-bottom: 10px;
  .condition-bar-left {
    display: flex;
    flex: 1;
    align-items: center;
    .put-item {
      display: flex;
      align-items: center;
      .put-title {
        min-width: 78px;
      }
      &:last-of-type {
        margin-left: 20px;
      }
    }
  }
  .condition-bar-right {
    display: flex;
    align-items: center;
    flex: 1;
    justify-content: flex-end;
  }
}
</style>
