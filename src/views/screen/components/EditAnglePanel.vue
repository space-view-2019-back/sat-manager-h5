<template>
  <div v-if="show">
    <div class="close">
      <el-button
        type="text"
        @click="$emit('closeEditAnglePanel')"
        icon="el-icon-close"
      ></el-button>
    </div>
    <div class="div-item">
      <div class="div-item-title">夹角1</div>
      <div class="div-item-content">
        <el-slider
          v-model="formData.angle1"
          :max="90"
          :min="0"
          :show-tooltip="true"
          @input="setData($event, 'angle1')"
          :show-input="true"
          :show-input-controls="false"
          input-size="mini"
        ></el-slider>
      </div>
    </div>
    <div class="div-item">
      <div class="div-item-title">夹角2</div>
      <div class="div-item-content">
        <el-slider
          v-model="formData.angle2"
          :max="90"
          :min="0"
          :show-tooltip="true"
          @input="setData($event, 'angle2')"
          :show-input="true"
          :show-input-controls="false"
          input-size="mini"
        ></el-slider>
      </div>
    </div>
    <div class="div-item">
      <div class="div-item-title">Heading</div>
      <div class="div-item-content">
        <el-slider
          v-model="formData.heading"
          :max="360"
          :min="0"
          :show-tooltip="true"
          @input="setData($event, 'heading')"
          :show-input="true"
          :show-input-controls="false"
          input-size="mini"
        ></el-slider>
      </div>
    </div>
    <div class="div-item">
      <div class="div-item-title">roll</div>
      <div class="div-item-content">
        <el-slider
          v-model="formData.roll"
          :max="360"
          :min="0"
          :show-tooltip="true"
          @input="setData($event, 'roll')"
          :show-input="true"
          :show-input-controls="false"
          input-size="mini"
        ></el-slider>
      </div>
    </div>
    <div class="div-item">
      <div class="div-item-title">pitch</div>
      <div class="div-item-content">
        <el-slider
          v-model="formData.pitch"
          :max="360"
          :min="0"
          :show-tooltip="true"
          @input="setData($event, 'pitch')"
          :show-input="true"
          :show-input-controls="false"
          input-size="mini"
        ></el-slider>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  date() {
    return {
      formData: {},
    }
  },
  props: {
    show: {
      type: Boolean,
      default: false,
    },
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    form(newData) {
      this.formData = newData
    },
  },
  methods: {
    setData(value, type) {
      this.$emit('input', { type, value })
    },
  },
}
</script>

<style lang="scss" scoped>
.close {
  text-align: right;
  height: 28px;
  .el-button {
    margin: 0;
    padding: 4px;
    color: #fff;
  }
}
.div-item {
  display: flex;
  color: white;
  padding: 1px;
  .div-item-title {
    display: flex;
    width: 60px;
    align-items: center;
  }
  .div-item-content {
    padding-left: 15px;
    width: calc(100% - 60px);
    ::v-deep .el-slider__input {
      width: 42px;
      .el-input__inner {
        padding: 0 4px;
      }
    }
    ::v-deep .el-slider__runway {
      margin-right: 50px;
    }
  }
}
</style>
