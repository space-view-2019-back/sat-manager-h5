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
                <el-button type="primary" icon="el-icon-plus">添加</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button>取消出入境提醒</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button>取消参数报警</el-button>
              </div>
            </div>
            <div class="configuration-table">
              <u-table
                ref="plTable"
                height="500"
                row-key="id"
                use-virtual
                :big-data-checkbox="checked"
                showBodyOverflow="title"
                showHeaderOverflow="title"
                border>
                <u-table-column type="selection" width="55"/>
                <u-table-column prop="alias" label="卫星代号" />
                <u-table-column prop="cnName" label="卫星名称" />
                <u-table-column prop="" label="所属星座" />
                <u-table-column prop="healthDesc" label="健康状态" />
                <u-table-column prop="launchTime" label="发射时间" />
                <u-table-column prop="" label="出入境提醒" />
                <u-table-column prop="" label="参数报警" />
              </u-table>
            </div>
          </div>
          <div class="configuration-item">
            <div class="configuration-title">参数订阅配置：</div>
            <div class="configuration-button">
              <div class="configuration-button-item">
                <el-button type="primary" icon="el-icon-plus">添加</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button>取消出入境提醒</el-button>
              </div>
              <div class="configuration-button-item">
                <el-button>取消参数报警</el-button>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="权限申请" name="permission-application">
        <div class="permission-container">
          <el-form ref="form" class="permission-form" :model="form" label-width="80px">
            <template v-for="item in permissionList">
              <div :key="item.id" class="permission-form-item">
                <el-form-item label="选择卫星">
                  <el-input v-model="item.name"></el-input>
                </el-form-item>
                <el-form-item label="角色申请">
                  <el-select v-model="item.region" placeholder="请选择活动区域">
                    <el-option label="区域一" value="shanghai"></el-option>
                    <el-option label="区域二" value="beijing"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="权限选择">
                  <el-select v-model="item.list" placeholder="请选择活动区域">
                    <el-option label="区域一" value="shanghai"></el-option>
                    <el-option label="区域二" value="beijing"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="申请说明">
                  <el-input v-model="item.name"></el-input>
                </el-form-item>
              </div>
            </template>
            <el-form-item>
              <el-button icon="el-icon-plus" class="add-person-apply">新增批量申请</el-button>
            </el-form-item>
            <el-form-item>
              <el-button>重置</el-button>
              <el-button type="primary">立即创建</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import notificationCenter from './notificationCenter'
export default {
  name: 'rightComponent',
  data () {
    return {
      activeTab: 'notification-center',
      // 权限申请列表
      form: {},
      checked: false,
      permissionList: [
        {
          id: 1,
          name: null,
          path: null,
          list: [],
          item: []
        }
      ]
    }
  },
  methods: {
    handleChecked (e) {
      console.log(e)
    }
  },
  components: {
    notificationCenter
  }
}
</script>

<style lang="scss">
.user-profile-right-container {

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
      }
      .add-person-apply {
        width: 100%;
        background-color: white;
        border-style: dashed;
        border-color: #dcdfe6;
        color: #333;
      }
      .add-person-apply:active,.add-person-apply:focus {
        background-color: white;
        border-color: #dcdfe6;
        color: #333;
      }
    }
    .el-select {
      width: 100%;
    }
  }
}
</style>
