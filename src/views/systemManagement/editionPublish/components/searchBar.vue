<template>
  <div class="serach">
    <el-form ref="form" :model="query" label-width="80px">
      <el-form-item label="版本标题" prop="title">
        <el-input v-model="query.title" class="title"></el-input>
      </el-form-item>

      <el-form-item label="版本内容">
        <el-input v-model="query.content" class="content"></el-input>
      </el-form-item>

      <el-form-item label="">
        <el-button
          type="primary"
          size="small"
          :loading="queryLoading"
          @click="searchQuery"
        >查询
        </el-button
        >
        <el-button
          size="small"
          v-if="auth('manage', $route)"
          @click="addEditionVisible = true"
        >创建
        </el-button
        >
      </el-form-item>
    </el-form>

    <el-dialog
      title="添加日志"
      :visible.sync="addEditionVisible"
      width="50%"
      :before-close="handleClose"
    >
      <el-form ref="addEditionFrom" :model="editionform" label-width="80px">
        <el-form-item
          prop="title"
          label="版本号"
          :rules="{
            required: true,
            message: '请输入版本号',
            trigger: 'blur',
          }"
        >
          <el-input v-model="editionform.title"></el-input>
        </el-form-item>

        <el-form-item
          prop="releaseTime"
          label="发布时间"
          :rules="{
            required: true,
            message: '请选择发布时间',
            trigger: 'blur',
          }"
        >
          <el-date-picker
            v-model="editionform.releaseTime"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择发布时间"
          />
        </el-form-item>

        <el-form-item
          prop="content"
          label="日志"
          :rules="{
            required: true,
            message: '请输入版本日志',
            trigger: 'change',
          }"
        >
          <Editor
            @editorChange="editorChange"
            :defaultValue="editionform.content"
            ref="Editor"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ReleaseLogModel from 'api/sat-basic/ReleaseLogModel'
import Editor from 'components/editor.vue'
import authMixin from '@/mixins/authMixin'

export default {
  mixins: [authMixin],
  data () {
    return {
      queryLoading: false,
      editType: '添加',
      query: {
        title: '',
        content: ''
      },
      addEditionVisible: false,
      editionform: {
        title: '',
        content: '',
        releaseTime: ''
      }
    }
  },
  components: {
    Editor
  },
  methods: {
    // 编辑版本日志
    onEditEdition () {
      this.editType = '更新'
      this.addEditionVisible = true
    },
    // 新增版本信息
    async submit () {
      this.$refs.addEditionFrom.validate(async (valid) => {
        if (valid) {
          const res = await ReleaseLogModel.saveOrUpdate(this.editionform)
          if (res.status) {
            this.addEditionVisible = false
            this.resForm()
            this.$EventBus.$emit('getEditionList')
            this.$toastUtil.showSuccessMessage(`${this.editType}成功!`)
          }
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    resForm () {
      this.editionform = {
        title: '',
        content: ''
      }
      this.$refs.Editor.html = ''
    },
    // 监听富文本
    editorChange ({
                    html,
                    text
                  }) {
      if (!text) {
        this.editionform.content = ''
        return
      }
      this.editionform.content = html
    },
    // 查询列表
    searchQuery () {
      this.queryLoading = true
      this.$EventBus.$emit('onEditionQuery', this.query)
    },
    // 关闭回调
    handleClose () {
      this.$confirm('确认关闭？')
        .then((_) => {
          this.resForm()
          this.addEditionVisible = false
        })
        .catch((_) => {
        })
    }
  },
  mounted () {
    this.$EventBus.$on('editionQueryLoading', () => {
      this.queryLoading = false
    })
    this.$EventBus.$on('editEdition', ({
                                         title,
                                         content,
                                         id
                                       }) => {
      this.editionform = {
        title,
        content,
        id
      }
      this.onEditEdition()
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('editionQueryLoading')
  }
}
</script>

<style lang="scss" scoped>
.serach {
  padding: 20px 5px 0;
  background-color: #fff;

  .el-form {
    display: flex;
    flex-wrap: wrap;

    .content {
      min-width: 400px;
    }

    .title {
      width: 100%;
    }

    ::v-deep .el-input__inner {
      height: 32px;
    }
  }

  .el-dialog {
    .el-form-item {
      width: 100%;
    }
  }
}
</style>
