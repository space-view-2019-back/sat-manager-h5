<template>
  <div style="border: 1px solid #ccc">
    <Toolbar
      style="border-bottom: 1px solid #ccc"
      :editor="editor"
      :defaultConfig="toolbarConfig"
      :mode="mode"
    />
    <strong></strong>
    <Editor
      :style="{height: `${height}px`, 'overflow-y': 'hidden'}"
      v-model="html"
      :defaultConfig="editorConfig"
      :mode="mode"
      @onCreated="onCreated"
      @onChange="onChange"
    />
  </div>
</template>
<script>
import {Editor, Toolbar} from '@wangeditor/editor-for-vue'
import globalFunction from 'utils/globalFunction'
import '@wangeditor/editor/dist/css/style.css'

export default {
  components: {
    Editor,
    Toolbar
  },
  props: {
    height: {
      type: [Number, String],
      default: 300
    },
    mode: {
      type: String,
      default: 'default' // default or 'simple'
    },
    defaultValue: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      editor: null,
      html: this.defaultValue,
      first: true, // 首次加载屏蔽change事件
      toolbarConfig: {
        excludeKeys: ['group-video', 'insertTable'] // 排除菜单组，写菜单组 key 的值即可
      },
      editorConfig: {placeholder: '请输入内容...'},
      filterKeys: ['headerSelect']
    }
  },
  methods: {
    onCreated(editor) {
      this.editor = Object.seal(editor) // 一定要用 Object.seal() ，否则会报错
    },
    onChange: globalFunction.debounce(function () {
      // 初始化屏蔽change事件
      if (this.first) {
        this.first = false
        return
      }
      const text = this.editor.getText()
      this.$emit('editorChange', {
        html: this.html,
        text
      })
    }, 200)
  },
  watch: {
    defaultValue() {
      this.html = this.defaultValue
    }
  },
  beforeDestroy() {
    const editor = this.editor
    if (editor == null) return
    editor.destroy() // 组件销毁时，及时销毁编辑器
  }
}
</script>

<style src="@wangeditor/editor/dist/css/style.css" scoped></style>
