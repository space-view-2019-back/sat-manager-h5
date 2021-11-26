<template>
  <el-dialog
    title="指令模板信息"
    :visible.sync="dialogVisible"
    class="instruction-tem-dialog"
    width="50%">
    <el-form ref="form" :model="form" label-width="80px">
      <el-form-item label="卫星">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="类型">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="名称">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.name"></el-input>
      </el-form-item>
      <el-form-item label="详情">
        <div class="instruction-manage-dialog-div">
          <div class="instruction-manage-dialog-type">
            <div class="dialog-type-box">
              <div class="dialog-type-title">
                <div class="dialog-type-title-type">类型</div>
                <div class="dialog-type-title-temp">对应的块模板</div>
              </div>
              <div class="dialog-type-title">
                <div class="dialog-type-title-type">数据块</div>
                <div class="dialog-type-title-temp">按文件号回放模式数据块</div>
              </div>
              <div class="dialog-type-title">
                <div class="dialog-type-title-type">指令块</div>
                <div class="dialog-type-title-temp">按文件号回放模式指令块</div>
              </div>
            </div>
            <div class="dialog-type-btn">
              <el-button type="text">新增数据块</el-button>
              <el-button type="text">新增指令块</el-button>
            </div>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
    <el-button @click="dialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
  </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'InstructionTemDialog',
  data () {
    return {
      dialogVisible: false,
      form: {}
    }
  }
}
</script>

<style lang="scss" scoped>
.instruction-tem-dialog {
  .instruction-manage-dialog-div {
    width: 100%;
    height: 300px;
    background-color: #dddddd;
    overflow: scroll;
    .instruction-manage-dialog-type {
      display: flex;
      padding: 10px;
      justify-content: space-between;
      .dialog-type-title {
        display: flex;
        .dialog-type-title-type {
          width: 240px;
        }
        .dialog-type-title-temp {
          width: 300px;
        }
      }
      .dialog-type-btn {
        display: flex;
        flex-direction: column;
        width: 120px;
        .el-button+.el-button {
          margin-left: 0!important;
        }
      }
    }
  }
}
</style>
