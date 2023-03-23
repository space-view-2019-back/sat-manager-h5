<template>
  <div class="add-edit-group">
    <el-dialog :title="mode === 'add' ? '添加分组' : '编辑分组'" :visible.sync="visible">
      <el-form :model="form" :rules="rules" ref="form" label-width="100px">
        <el-form-item label="分组代号" prop="code">
          <el-input size="small" v-model="form.code"></el-input>
        </el-form-item>
        <el-form-item label="分组名称" prop="name">
          <el-input size="small" v-model="form.name"></el-input>
        </el-form-item>
        <el-form-item label="分组说明" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="6"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-popconfirm
          title="是否确认删除？"
          v-if="mode === 'edit'"
          @confirm="removeGroup(form.id)"
        >
          <el-button class="del-button" slot="reference" type="danger" size="small">
            删除
          </el-button>
        </el-popconfirm>
        <el-button @click="visible = false" size="small">取 消</el-button>
        <el-button
          type="primary"
          size="small"
          @click="saveOrUpdateGroup"
          :loading="loading"
        >
          确 定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'

export default {
  data() {
    return {
      mode: 'add',
      visible: false,
      loading: false,
      form: {
        code: '', // 代号
        name: '', // 名称
        description: '',
      },
      rules: {
        code: [{ required: true, message: '请输入分组代号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入分组名称', trigger: 'blur' }],
        description: [{ required: true, message: '请输入分组说明', trigger: 'blur' }],
      },
    }
  },
  methods: {
    /**
     * 新建或编辑分组
     */
    async saveOrUpdateGroup() {
      const params = {
        satelliteId: this.satellite.id,
        ...this.form,
      }
      this.loading = true
      const promise = await InstructionGroupModel.saveOrUpdate(params)
      if (promise.data.status) {
        let message = params.id ? '编辑' : '添加'
        this.$message.success(`${message}分组成功`)
        this.visible = false
        this.$EventBus.$emit('updateGroupList', {
          mode: 'saveOrUpdate',
          groupId: null,
        })
      }
      this.loading = false
    },
    /**
     * 删除分组
     */
    async removeGroup(groupId) {
      const promise = await InstructionGroupModel.removeGroup(groupId)
      if (promise.data.status) {
        this.$message.success(`删除成功`)
        this.visible = false
        this.$EventBus.$emit('updateGroupList', {
          mode: 'remove',
          groupId,
        })
      }
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
    }),
  },
  mounted() {
    this.$EventBus.$on('addOrEditGroup', (row) => {
      if (row.id) {
        this.mode = 'edit'
        this.form = { ...row }
      } else {
        this.mode = 'add'
        this.form = this.$options.data().form
      }
      this.visible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('addOrEditGroup')
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog {
  width: 632px;
  .el-dialog__body {
    padding: 10px 20px;
  }
  .el-input {
    width: 70%;
  }
  .el-textarea {
    width: 90%;
  }
  .dialog-footer {
    position: relative;
    .del-button {
      position: absolute;
      left: 0;
    }
  }
}
</style>
