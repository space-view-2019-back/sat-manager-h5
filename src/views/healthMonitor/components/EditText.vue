<template>
  <div class="edit" @click="isEdit = true">
    <span v-if="!isEdit" :class="{ error: isError }">
      {{ text }}
    </span>
    <el-input
      v-else
      v-model="value"
      autofocus
      ref="input"
      @blur="isEdit = false"
    ></el-input>
  </div>
</template>

<script>
export default {
  props: {
    text: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      default: 'number',
    },
  },
  data() {
    return {
      isEdit: false,
      value: '',
    }
  },
  computed: {
    isError() {
      if (this.type === 'number' && Number(this.text)) {
        return true
      }
      if (this.type === 'string' && this.text !== '正常') {
        return true
      }
      return false
    },
  },
  watch: {
    text() {
      this.value = this.text
    },
    value() {},
    isEdit() {
      if (this.isEdit) {
        setTimeout(() => {
          this.$refs.input.focus()
        }, 0)
      } else {
        this.$emit('change', this.value)
      }
    },
  },
  mounted() {
    this.value = this.text
  },
}
</script>

<style lang="scss" scoped>
.edit {
  display: inline-block;
  cursor: pointer;
  min-width: 60%;
  max-width: 90%;
  height: 23px;
  padding: 0 5px;
  border: 1px solid #ccc;

  .error {
    color: red;
  }

  ::v-deep .el-input__inner {
    height: 23px;
    border: 0;
  }
  ::v-deep .el-input {
    input {
      padding: 0 5px;
    }
  }
}
</style>
