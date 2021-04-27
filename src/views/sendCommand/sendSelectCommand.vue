<template>
  <div>
    <div class="search">
      <span style="width:90px">指令查询：</span>
      <el-input v-model="input"
                placeholder="请输入内容"></el-input>
      <div class="searchButton">搜索</div>
    </div>
    <div class="table">
      <u-table :data="tableData"
               beautifyTable
               highlight-current-row
               inverse-current-row
               header-drag-style
               :border="true">
        <u-table-column prop="name"
                        label="名字"
                        :borderLine="false"
                        width="180">
        </u-table-column>
        <u-table-column prop="sex"
                        label="性别"
                        :borderLine="false"
                        width="180">
        </u-table-column>
        <u-table-column prop="age"
                        :borderLine="false"
                        :resizable="false"
                        label="年龄">
        </u-table-column>
      </u-table>
    </div>
  </div>
</template>
<script>
export default {
  data () {
    return {
      input: '',
      tableData: [{
        sex: '男',
        name: '王小虎',
        age: '15'
      }, {
        sex: '女',
        name: '王小明',
        age: '15'
      }, {
        sex: '女',
        name: '王小丽',
        age: '15'
      }, {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }
        , {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }
        , {
        sex: '未知',
        name: '王小狗',
        age: '15'
      }],
    }
  }
}
</script>
<style lang="less" scoped>
.search {
  display: flex;
  span {
    font-weight: 400;
    font-style: normal;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.847058823529412);
    text-align: right;
    line-height: 32px;
    width: 40px;
  }
  /deep/.el-input__inner {
    height: 32px;
    line-height: 32px;
    width: 220px;
  }
  .searchButton {
    width: 70px;
    height: 32px;
    line-height: 32px;
    border-radius: 5px;
    color: #fff;
    background-color: #409eff;
    border-color: #409eff;
    cursor: pointer;
    text-align: center;
  }
}
.table {
  margin-top: 10px;
  height: 40vh;
  overflow-y: auto;
}
</style>