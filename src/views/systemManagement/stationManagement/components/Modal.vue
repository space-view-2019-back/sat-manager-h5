<template>
  <el-dialog :title="title" :visible.sync="isVisible" :width="width" :before-close="handleClose">
    <el-form ref="form" :model="formData" label-width="120px" style="width: 80%">
      <el-row>
        <el-col :span="12">
          <el-form-item label="地面站名称">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="标识">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="运营商">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经度">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="纬度">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="高程">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="天线口径">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="最低仰角">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="最高仰角">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="频段">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="功能">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-input v-model="formData.name"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="描述信息">
        <el-input v-model="formData.name"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="$emit('sonEvent', 'visible')">取 消</el-button>
      <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'Modal',
  props: {
    width: {
      type: String,
      default: () => {
        return '60%'
      }
    },
    title: {
      type: String,
      default: () => {
        return 'title'
      }
    },
    isVisible: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    form: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      formData: this.form
    }
  },
  methods: {
    handleClose (done) {
      if (this.option) {
        this.$confirm('输入未保存，是否退出？')
          .then(_ => {
            this.$emit('sonEvent', 'visible')
          })
          .catch(_ => {
          })
      } else {
        this.$emit('sonEvent', 'visible')
      }
    }
  }
}
</script>

<style scoped>

</style>
