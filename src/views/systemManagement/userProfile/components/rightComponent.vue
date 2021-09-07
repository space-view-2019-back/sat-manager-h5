<template>
  <div class="user-profile-right-container">
    <el-tabs v-model="activeTab">
      <el-tab-pane name="notification-center">
        <template #label>
          <span>通知中心</span>
        </template>
        <notification-center></notification-center>
      </el-tab-pane>
      <el-tab-pane label="订阅配置" name="subscription-configuration">
        <div class="user-configuration-container">
          <div class="configuration-item">
            <div class="configuration-title">卫星订阅配置：</div>
            <div class="configuration-button">
              <div class="configuration-button-item">
                <el-button icon="el-icon-plus" type="primary" @click="addAllInfoFun">添加</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button @click="cancelInfo">取消出入境提醒</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button @click="cancelAlartInfo">取消参数报警</el-button>
              </div>
            </div>
            <div class="configuration-table">
              <el-table
                ref="subscribeTable"
                :data="subscribeData"
                header-cell-class-name="table-header-style"
                height="280"
                style="width: 100%"
                @selection-change="subscribeSelection">
                <el-table-column type="selection" width="55"/>
                <el-table-column label="卫星代号" prop="alias" width="240"></el-table-column>
                <el-table-column label="卫星名称" prop="cnName" width="120"></el-table-column>
                <el-table-column label="所属星座" prop="constellation"></el-table-column>
                <el-table-column label="健康状态">
                  <template slot-scope="{row}">
                    <span :class="row.healthDesc === '健康' ? 's' : 'status-box-enable' " class="status-box">
                       {{ row.healthDesc }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="发射时间" prop="launchTime" width="180"></el-table-column>
                <el-table-column label="出入境提醒">
                  <template slot-scope="{row}">
                    <el-button type="text" @click="satelliteReminderFun(row)">
                      {{ row.isSatelliteInfoReminder ? '取消订阅' : '订阅' }}
                    </el-button>
                  </template>
                </el-table-column>
                <el-table-column label="参数报警">
                  <template slot-scope="{row}">
                    <el-button type="text" @click="paramsAlarmFun(row)"> {{ row.isParamErrorAlarm ? '取消订阅' : '订阅' }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="configuration-item">
            <div class="configuration-title">参数订阅配置：</div>
            <div class="configuration-button">
              <div class="configuration-button-item">
                <el-button icon="el-icon-plus" type="primary" @click="addParamsFun">添加</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button @click="ruleAllSubFun">取消规则更动提醒</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button @click="abnormalSubAllFun">取消异常报警</el-button>
              </div>
            </div>
            <div class="configuration-table">
              <el-collapse v-model="activeSubName" accordion>
                <template v-for="(value,key,index) in subList">
                  <el-collapse-item :key="key" :title="key" :name="index">
                    <template slot="title">
                     <div class="el-collapse-item-name">
                       <div> {{key}} </div>
                       <div class="el-collapse-button-button-item">
                         <el-button size="mini" @click.stop="deleteGroupFun(key, value[0].id)">删除</el-button>
                       </div>
                     </div>
                    </template>
                    <el-table
                      :ref="'paramTable'+ index"
                      :data="value[0].params"
                      header-cell-class-name="table-header-style"
                      max-height="280"
                      style="width: 100%"
                      @selection-change="paramSelection">
                      <el-table-column type="selection" width="55"/>
                      <el-table-column label="参数代号" prop="paraCode"></el-table-column>
                      <el-table-column label="参数名称" prop="paraName" width="240"></el-table-column>
                      <el-table-column label="所属卫星" prop="satelliteName"></el-table-column>
                      <el-table-column label="最新状态">
                        <template slot-scope="{row}">
                    <span :class="row.paraValueType === 1 ? 's' : 'status-box-enable' " class="status-box">
                       {{ row.paraValueType === 1 ? '有效' : '无效' }}
                    </span>
                        </template>
                      </el-table-column>
                      <el-table-column label="历史范围" prop="launchTime">
                        <template slot-scope="{row}">
                          <span>[{{ row.minValue }}, {{ row.maxValue }} ]</span>
                        </template>
                      </el-table-column>
                      <el-table-column label="累计异常计数" prop="errorCount" width="120"></el-table-column>
                      <el-table-column label="规则更动">
                        <template slot-scope="{row}">

                          <el-button type="text" @click="rulSubFun(row)">{{
                              row.isParamRuleReminder ? '取消订阅' : '订阅'
                            }}
                          </el-button>
                        </template>
                      </el-table-column>
                      <el-table-column label="异常报警">
                        <template slot-scope="{row}">
                          <el-button type="text" @click="abnormalSubFun(row)">{{
                              row.isParamErrorAlarm ? '取消订阅' : '订阅'
                            }}
                          </el-button>
                        </template>
                      </el-table-column>
                    </el-table>
                  </el-collapse-item>
                </template>
              </el-collapse>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="权限申请" name="permission-application">
        <div class="permission-container scroll-main">
          <el-form ref="permissionForm" :model="form" class="permission-form" label-width="80px">
            <template v-for="(item, index) in form.permissionLists">
              <div :key="index" class="permission-form-item">
                <div class="img-hover-btn">
                  <el-button size="small" @click="delPersonItem(index)">删除</el-button>
                </div>
                <el-form-item :prop="'permissionLists.' + index + '.satelliteId'" :rules="rules.satelliteId"
                              label="选择卫星">
                  <el-select v-model="item.satelliteId" placeholder="请选择">
                    <el-option-group
                      v-for="group in satelliteList"
                      :key="group.name"
                      :label="group.name">
                      <el-option
                        v-for="item1 in group.options"
                        :key="item1.id"
                        :label="item1.cnName"
                        :value="item1.id">
                      </el-option>
                    </el-option-group>
                  </el-select>
                </el-form-item>
                <el-form-item :prop="'permissionLists.' + index + '.roleIds'"
                              :rules="rules.roleIds"
                              label="角色申请"
                >
                  <el-select v-model="item.roleIds" multiple placeholder="请选择角色" @change="rolesChange(item)">
                    <el-option
                      v-for="item2 in roleOptions"
                      :key="item2.id"
                      :label="item2.roleName"
                      :value="item2.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :prop="'permissionLists.' + index + '.permissionIds'" :rules="rules.permissionIds"
                              label="权限选择">
                  <el-select v-model="item.permissionIds" multiple placeholder="请选择权限">
                    <el-option
                      v-for="item3 in item.permissionList"
                      :key="item3.id"
                      :label="item3.permissionName"
                      :value="item3.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="申请说明" prop="applicationDesc">
                  <el-input v-model="item.applicationDesc" type="textarea"></el-input>
                </el-form-item>
              </div>
            </template>
            <el-form-item>
              <el-button class="add-person-apply" icon="el-icon-plus" @click="addPersonList">新增批量申请</el-button>
            </el-form-item>
            <el-form-item>
              <el-button @click="resetForm">重置</el-button>
              <el-button type="primary" @click="personSubmit">立即创建</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-dialog :visible.sync="subParamsVisible" title="订阅参数">
      <el-table
        ref="usableTable"
        :data="usableTable"
        header-cell-class-name="table-header-style"
        height="280"
        style="width: 100%"
        @selection-change="usableParamSelection">
        <el-table-column type="selection" width="55"/>
        <el-table-column label="参数代号" prop="paraCode"></el-table-column>
        <el-table-column label="参数名称" prop="paraName"></el-table-column>
        <el-table-column label="所属卫星" prop="satelliteName"></el-table-column>
      </el-table>
      <div class="current-box">
        <el-pagination
          :current-page="pageQuery.current"
          :page-size="pageQuery.size"
          :total="pageTotal"
          background
          layout="total, prev, pager, next"
          @current-change="handleSizeChange">
        </el-pagination>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="subParamsVisible = false">取 消</el-button>
        <el-button type="primary" @click="groupVisible = true">保存</el-button>
      </div>
    </el-dialog>
    <el-dialog
      :visible.sync="groupVisible"
      title="订阅组"
      width="40%">
      <el-form :inline="true">
        <el-form-item label="订阅组">
          <el-select v-model="groupId" placeholder="请选择订阅组">
            <template v-for="item in groupList">
              <el-option :key="item.id" :label="item.groupName" :value="item.id"></el-option>
            </template>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="groupVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveTableSub">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { uniqBy } from 'lodash'
import userProfileModel from 'api/sat-user/SubscribeModel'
import SatelliteModel from 'api/sat-satellite/SatelliteModel'
import notificationCenter from './notificationCenter'
import UserModel from 'api/sat-user/UserModel'

export default {
  name: 'rightComponent',
  data () {
    const roleValid = (rule, value, callback) => {
      if (value && value.length > 0) {
        callback()
      } else {
        callback(new Error('必填项'))
      }
    }
    return {
      activeTab: 'notification-center', // 权限申请列表
      form: {
        permissionLists: [{
          satelliteId: null,
          roleIds: [],
          permissionIds: [],
          applicationDesc: null, // 权限
          permissionList: []
        }]
      },
      checked: false, // 订阅配置
      subscribeData: [],
      paramsData: [], // 卫星列表
      satelliteList: [], // 卫星ID
      subscribeIds: null, // 角色
      roleOptions: [],
      rules: {
        satelliteId: [{
          validator: roleValid,
          required: true,
          trigger: 'change'
        }],
        roleIds: [{
          validator: roleValid,
          required: true,
          trigger: ['blur', 'change']
        }],
        permissionIds: [{
          validator: roleValid,
          required: true,
          trigger: 'change'
        }]
      },
      subParamsVisible: false,
      subParamsList: [],
      paramIds: null, // 分页
      pageQuery: {
        size: 10,
        current: 1
      }, // 可选参数
      usableTable: [],
      usableIds: [],
      pageTotal: 0,
      // 用户订阅组
      subList: {},
      activeSubName: 1,
      groupList: [],
      groupVisible: false,
      groupId: null
    }
  },
  created () {
    this.getData()
    this.getSubData()
    this.queryGroupList()
  },
  methods: {
    resetForm () {
      this.$refs.permissionForm.resetFields()
    },
    // 查询用户订阅组信息及其下参数信息
    async getSubData () {
      const res = await UserModel.queryAllGroup()
      const {
        data: {
          status,
          info
        }
      } = res
      if (status) {
        console.log(info)
        this.subList = info
      }
    },
    async getData () {
      // 获取卫星列表
      const satelliteRes = await SatelliteModel.querySatelliteGroup()
      if (satelliteRes.data.status) {
        const { data: { info } } = satelliteRes
        const arr = []
        for (const key in info) {
          // arr = [...[arr], ...info[key]]
          if (Object.prototype.hasOwnProperty.call(info, key)) {
            const obj = {
              name: key,
              options: info[key]
            }
            arr.push(obj)
          }
        }
        this.satelliteList = arr
      }
      // 获取所有角色信息
      const roleRes = await userProfileModel.getAllRoleInfos()
      console.log(roleRes)
      if (roleRes.data.status) {
        const { data: { info } } = roleRes
        this.roleOptions = info
        console.log(info)
      }
      // 已订阅参数
      await this.userAlreadyParam()
      await this.getSatelliteFun()
    }, // 用户可订阅的卫星
    async getSatelliteFun () {
      const res = await userProfileModel.subscribableSatList()
      if (res.data.status) {
        const { data: { info } } = res
        this.subscribeData = info
      }
    }, // 用户已订阅参数
    async userAlreadyParam () {
      await this.getSubData()
      // const res = await userProfileModel.subscribableParam()
      // if (res.data.status) {
      //   const { data: { info } } = res
      //   this.paramsData = info
      // }
    }, // 新增权限批量申请
    addPersonList () {
      console.log('新增')
      const personObj = {
        satelliteId: null,
        roleIds: [],
        permissionIds: [],
        applicationDesc: null, // 权限
        permissionList: []
      }
      this.form.permissionLists.push(personObj)
    }, // 删除申请列表
    delPersonItem (index) {
      if (this.form.permissionLists.length > 1) {
        this.form.permissionLists.splice(index, 1)
      }
    }, // 选择角色发生变化
    rolesChange (item) {
      // 合并权限
      try {
        const { roleIds } = item
        console.log(roleIds, this.roleOptions)
        let permiss = []
        roleIds.forEach(v => {
          const obj = this.roleOptions.find(s => v === s.id)
          if (obj.permissionList) permiss = permiss.concat(obj?.permissionList)
        })
        item.permissionIds = []
        // 数组去重
        item.permissionList = uniqBy(permiss, 'id')
      } catch (e) {
        console.error('出错')
      }
    }, // 立即创建
    personSubmit () {
      this.$refs.permissionForm.validate(async (valid) => {
        if (valid) {
          const res = await userProfileModel.userApplication(this.form.permissionLists)
          if (res.data.status) {
            const { data: { info } } = res
            this.$message.success(info)
          }
        }
      })
    }, // 卫星订阅多选
    subscribeSelection (e) {
      let str = ''
      e.forEach(v => {
        str += v.id + ','
      })
      this.subscribeIds = str.slice(0, str.length - 1)
    }, // 参数订阅多选
    paramSelection (e) {
      let str = ''
      e.forEach(v => {
        str += v.id + ','
      })
      this.paramIds = str.slice(0, str.length - 1)
    }, // 出入境提醒订阅
    satelliteReminderFun ({ isSatelliteInfoReminder, id }) {
      const data = {
        isSatelliteInfo: !isSatelliteInfoReminder,
        satelliteIds: id
      }
      this.satSubscribeConfigFun(data)
    }, // 参数订阅
    paramsAlarmFun ({ isParamErrorAlarm, id }) {
      const data = {
        isParamAlarm: !isParamErrorAlarm,
        satelliteIds: id
      }
      this.satSubscribeConfigFun(data)
    }, // 取消出入境提醒
    cancelInfo () {
      if (this.subscribeIds && this.subscribeIds.length > 0) {
        const data = {
          isSatelliteInfo: false,
          satelliteIds: this.subscribeIds
        }
        this.satSubscribeConfigFun(data)
      } else {
        this.$message.warning('请选择卫星')
      }
    }, // 取消参数报警
    cancelAlartInfo () {
      if (this.subscribeIds && this.subscribeIds.length > 0) {
        const data = {
          isParamAlarm: false,
          satelliteIds: this.subscribeIds
        }
        this.satSubscribeConfigFun(data)
      } else {
        this.$message.warning('请选择卫星')
      }
    }, // 新增所有卫星提醒
    addAllInfoFun () {
      if (this.subscribeIds && this.subscribeIds.length > 0) {
        const data = {
          isParamAlarm: true,
          isSatelliteInfo: true,
          satelliteIds: this.subscribeIds
        }
        this.satSubscribeConfigFun(data)
      } else {
        this.$message.warning('请选择卫星')
      }
    }, // 订阅接口
    async satSubscribeConfigFun (data) {
      const res = await userProfileModel.satSubscribeConfig(data)
      console.log(res)
      if (res.data.status) {
        await this.getSatelliteFun()
        this.$message.success(res.data.info)
      }
    }, // 添加参数订阅
    addParamsFun () {
      this.pageQuery = {
        current: 1,
        size: 10
      }
      this.groupId = null
      this.getConfigFun(true)
    }, // 获取可订阅接口
    async getConfigFun (isLoading = false) {
      let loading
      if (isLoading) {
         loading = this.$loading({
          lock: true,
          text: '加载中',
          spinner: 'el-icon-loading',
          background: 'rgba(255, 255, 255, 0.8)'
        })
      }
      // 用户可订阅参数
      try {
        const res1 = await userProfileModel.subscribableParamList(this.pageQuery)
        console.log(res1)
        if (res1.data.status) {
          const { data: { info: { records, total } } } = res1
          // this.subParamsList = info
          console.log(records)
          this.usableTable = records
          this.pageTotal = total
          this.subParamsVisible = true
        }
      } catch (err) {
        this.$message.warning('请求出错')
      } finally {
        loading?.close()
      }
    }, // 可选参数多选框
    usableParamSelection (e) {
      this.usableIds = e
    }, // 分页
    handleSizeChange (e) {
      this.pageQuery.current = e
      this.getConfigFun()
    }, // 保存,
    async saveTableSub () {
      if (!this.groupId) {
        this.$message.warning('必须选择一个订阅组')
        return
      }
      const arr = this.usableIds
      if (arr.length < 1) {
        this.$message.warning('请选择参数')
        return
      }
      const newArr = []
      arr.forEach(v => {
        const {
          id,
          satelliteId
        } = v
        const obj = {
          id,
          satelliteId
        }
        newArr.push(obj)
      })
      const res = await userProfileModel.saveUserSubscribe({ params: newArr, groupId: this.groupId })
      console.log(res)
      if (res.data.status) {
        const { data: { info } } = res
        this.subParamsVisible = false
        this.groupVisible = false
        this.$message.success(info)
        await this.userAlreadyParam()
      }
      // let str = ''
      // arr.forEach(v => {
      //   str += v.id + ','
      // })
      // console.log(str.slice(0, str.length - 1))
    }, // 订阅规则改动
    rulSubFun ({
                 isParamRuleReminder,
                 id
               }) {
      // isPushPara 是否推送参数异常信息
      // paraIds
      // 需要修改的参数id集合
      // isPushParamRule
      // 是否推送参数规则更动
      // isParamRuleReminder isParamErrorAlarm
      const data = {
        isPushParamRule: !isParamRuleReminder,
        paraIds: id
      }
      this.paramSubscribeConfigFun(data)
    }, // 订阅异常报警
    abnormalSubFun ({
                      id,
                      isParamErrorAlarm
                    }) {
      const data = {
        isPushPara: !isParamErrorAlarm,
        paraIds: id
      }
      this.paramSubscribeConfigFun(data)
    }, // 取消所有规则改动
    ruleAllSubFun () {
      if (this.paramIds && this.paramIds.length > 0) {
        const data = {
          isPushParamRule: false,
          paraIds: this.paramIds
        }
        this.paramSubscribeConfigFun(data)
      } else {
        this.$message.warning('请选择参数')
      }
    }, // 取消所有异常报警
    abnormalSubAllFun () {
      if (this.paramIds && this.paramIds.length > 0) {
        const data = {
          isPushPara: false,
          paraIds: this.paramIds
        }
        this.paramSubscribeConfigFun(data)
      } else {
        this.$message.warning('请选择参数')
      }
    }, // 参数订阅接口
    async paramSubscribeConfigFun (data) {
      const res = await userProfileModel.paramSubscribeConfig(data)
      console.log(res)
      if (res.data.status) {
        await this.userAlreadyParam()
        this.$message.success(res.data.info)
      }
    },
    // 删除分组
    deleteGroupFun (name, id) {
      const that = this
      that.$confirm(`操作将删除${name} 分组, 是否继续?`, '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async () => {
          const res = await UserModel.deleteAllGroup(id)
          const { data: { status } } = res
          if (status) {
            await this.getSubData()
            that.$message({
              type: 'success',
              message: '删除成功!'
            })
          } else {
            that.$message({
              type: 'warning',
              message: '删除失败!'
            })
          }
        }).catch(() => {})
    },
    // 查询订阅组
    async queryGroupList () {
      const res = await UserModel.queryGroupMsg()
      const {
        data: {
          status,
          info
        }
      } = res
      if (status) {
        this.groupList = info
      }
    }
  },
  components: {
    notificationCenter
  }
}
</script>

<style lang="scss">
.user-profile-right-container {
  .el-table__body-wrapper::-webkit-scrollbar {
    display: none !important;
  }

  .current-box {
    text-align: center;
    margin-top: 15px;
  }

  .scroll-main {
    height: calc(100vh - 130px);
    overflow: scroll;
  }

  .configuration-table {
    overflow-y: scroll;
    height: 280px;
    .table-header-style {
      background-color: rgba(250, 250, 250, 1);
      border: 1px solid rgba(232, 232, 232, 1);
      border-left: none;
      border-right: none;
    }
  }

  .status-box {
    display: block;
    text-align: center;
    position: relative;

    &:before {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #18A957;
      content: '*';
      display: block;
      position: absolute;
      top: calc(50% - 4px);
      text-indent: 9999px;
      left: 5px;
    }
  }

  .status-box-enable {
    &:before {
      background-color: #FFBF00 !important;
    }
  }

  .el-button {
    padding: 10px 20px;
  }

  .user-profile-notification {
    .notification-title {
      display: flex;
      align-items: center;

      .notification-title-item {
        margin: 0 10px;
      }
    }

    .user-info-container {
      color: rgba(0, 0, 0, .6);
      padding: 10px;

      .user-info-item {
        margin-top: 20px;

        .user-info-box {
          display: flex;

          .user-info-check-box {
            margin-right: 20px;
            margin-top: 10px;
            flex: 1;
            max-width: 20px;

            .el-checkbox__label {
              display: none;
            }
          }

          .user-info-detail-box {
            flex: 5;
            border-bottom: 1px rgb(233, 233, 233) solid;
          }
        }

        .user-tab-box {
          margin: 10px;

          .el-tag {
            font-size: 14px;
            margin-right: 15px;
            height: 28px;
            line-height: 28px;
          }
        }

        .user-info-list-box {
          .user-info-list {
            line-height: 20px;
            white-space: pre-wrap;
            font-size: 14px;
          }

          .user-info-list-time {
            margin: 16px 0;
            color: rgba(0, 0, 0, .25);
          }
        }

        .user-info-title {
          .title-trim {
            display: block;
            font-size: 20px;
            color: #000000;
            font-weight: bold;
          }
        }
      }
    }
  }

  .user-configuration-container {
    .configuration-item {
      padding-bottom: 20px;
      border-bottom: 1px solid #E8E8E8;

      .configuration-title {
        font-size: 16px;
        font-weight: 650;
        padding: 10px 0;
      }

      .configuration-button {
        display: flex;
        margin: 10px 0;

        .configuration-button-item {
          margin-right: 10px;
        }
      }
    }
  }

  .permission-container {
    text-align: center;
    width: 60%;
    margin: 0 auto;

    .permission-form {
      margin-top: 20px;

      .permission-form-item {
        border-bottom: 1px solid #E8E8E8;
        margin-bottom: 20px;
        position: relative;
        padding: 20px 80px;

        &:hover {
          .img-hover-btn {
            display: block;
          }
        }

        .img-hover-btn {
          position: absolute;
          bottom: 50px;
          right: 0;
          display: none;
          z-index: 9999;
        }
      }

      .add-person-apply {
        width: 100%;
        background-color: white;
        border-style: dashed;
        border-color: #dcdfe6;
        color: #333;
      }

      .add-person-apply:active, .add-person-apply:focus {
        background-color: white;
        border-color: #dcdfe6;
        color: #333;
      }
    }

    .el-select {
      width: 100%;
    }
  }
  .el-collapse-item-name {
    display: flex;
    width: 100%;
    justify-content: space-between;
    .el-collapse-button-button-item {
      margin-right: 10px;
    }
  }
}
</style>
