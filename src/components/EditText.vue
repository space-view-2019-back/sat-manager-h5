<template>
  <div class="edit">
    <span v-if="!isEdit" @click="isEdit = true"
      >{{ text }} <i class="el-icon-edit"></i
    ></span>
    <el-input
      v-else
      v-model="value"
      placeholder="请输入内容"
      autofocus
      ref="input"
      @blur="isEdit = false"
    ></el-input>
  </div>
</template>

<script>
export default {
  props: {
    text: String,
    default: "",
  },
  data() {
    return {
      isEdit: false,
      value: "",
    };
  },
  methods: {},
  watch: {
    text() {
      this.value = this.text;
    },
    value() {
      this.$emit("change", this.value);
    },
    isEdit() {
      if (this.isEdit) {
        setTimeout(() => {
          // this.$refs.input.focus();
        }, 0);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.edit {
  display: inline-block;
  padding: 0 3px;
  cursor: pointer;
  border-radius: 4px;
  border: 1px solid #b7b7b7;

  ::v-deep .el-input__inner {
    height: 23px;
    border: 0;
  }
}
</style>
