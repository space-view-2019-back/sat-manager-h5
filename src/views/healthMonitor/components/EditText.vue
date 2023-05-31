<template>
  <div :class="{ errorInput: !isTextarea, errorTextarea: isTextarea }">
    <div
      @click="showEdit"
      :class="{
        edit: !isEdit || !isTextarea,
      }"
    >
      <span v-if="!isEdit" :class="{ error: isError }">
        {{ text }}
      </span>
      <el-input
        v-else-if="!isTextarea"
        v-model="value"
        autofocus
        ref="input"
        @blur="isEdit = false"
      ></el-input>

      <el-input
        v-else-if="isEdit"
        type="textarea"
        ref="textarea"
        class="foot-textarea"
        :autosize="{ minRows: 2, maxRows: 2 }"
        placeholder="请输入内容"
        @blur="textareaBlur"
        v-model="value"
      ></el-input>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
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
    footerData: {
      type: Object,
      default: () => ({}),
    },
    reportInfo: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      isEdit: false,
      value: '',
    }
  },
  methods: {
    showEdit() {
      if (!this.reportInfo.createUserId) {
        this.isEdit = true
        return
      }
      if (this.reportInfo.createUserId !== store.state.user.id) {
        this.$message.warning('非创建人，不能修改报表!')
        return
      }
      this.isEdit = true
    },
    textareaBlur() {
      this.isEdit = false
    },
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
    isTextarea() {
      return this.footerData.footerName === 'EXCEPTION_RESULT'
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
          if (this.isTextarea) {
            this.$refs.textarea.focus()
          } else {
            this.$refs.input.focus()
          }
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
  min-width: 80%;
  max-width: 90%;
  height: 23px;
  padding: 0 5px;

  .error {
    color: red;
  }

  ::v-deep .el-input__inner {
    height: 23px;
    // border: 0;
  }
  ::v-deep .el-input {
    input {
      padding: 0 5px;
    }
  }
}
::v-deep .foot-textarea {
  width: 80% !important;
  height: 80px !important;
}

.errorInput {
  padding: 5px 0 !important;
}

.errorTextarea {
  padding-top: 10px;
  height: 64px;
  .edit {
    height: 50px;
  }
}
</style>
