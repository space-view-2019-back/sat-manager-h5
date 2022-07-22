<template>
  <div class="user-profile-container">
    <div class="user-profile-main">
      <div class="user-left-box">
        <left-component :user-form="userForm"></left-component>
      </div>
      <div class="user-left-right">
        <right-component></right-component>
      </div>
    </div>
  </div>
</template>

<script>
import userProfileModel from 'api/sat-user/SubscribeModel'
import rightComponent from './components/rightComponent'
import leftComponent from './components/leftComponent'
import UserModel from 'api/sat-user/UserModel'

let vm
export default {
  name: 'index',
  data () {
    return {
      userForm: {},
      msgQuery: {
        current: 1,
        size: 10
      }
    }
  },
  created () {
    vm = this
    vm.getData()
  },
  methods: {
    getData () {
      // 获取个人信息
      UserModel.getInfo().then(res => {
        const {
          data,
          data: { info }
        } = res
        if (data.status) {
          vm.userForm = info
        }
      })
      // 获取个人卫星订阅信息
      // const data = {
      //   queryType: 2,
      //   satelliteIds: [],
      //   userIds: [],
      //   paramIds: []
      // }
      // userProfileModel.querySubscribeInfo(data).then(res => {
      //   if (res.status) {
      //     let data = []
      //     const { data: { info } } = res
      //     Object.keys(info).forEach(v => {
      //       data = [...data, ...info[v]]
      //     })
      //     console.log(data)
      //   }
      // })
    }
  },
  components: {
    rightComponent,
    leftComponent
  }
}
</script>

<style lang="scss">
.user-profile-container {
  //padding: 20px;

  .icon {
    font-size: 12px;
    cursor: pointer;
    margin: 0 5px;
  }

  .user-profile-main {
    display: flex;

    .user-left-box {
      padding: 0 20px;
      min-width: 360px;
      max-width: 362px;
      border-right: 5px solid #f2f2f2;
      height: calc(100vh - 54px);
      flex: 1;
      background-color: #FFFFFF;

      .user-left-title {
        text-align: center;
        margin-bottom: 20px;

        .user-title {
          font-size: 20px;
          font-weight: bold;
        }
      }

      .user-left-list {
        padding-bottom: 15px;
        border-bottom: 1px dashed #ccc;

        .user-left-item {
          line-height: 32px;
        }
      }
    }

    .user-left-right {
      flex: 2;
      padding: 10px 20px;
      background-color: #FFFFFF;
    }
  }
}
</style>
