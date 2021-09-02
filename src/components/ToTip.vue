<template>
  <div class="to-tip">
    <form method="post" target="_blank" class="yuntucao-link" action="https://support.qq.com/product/348494"> <!--把1221数字换成你的产品ID，否则会不成功-->
      <input type="hidden"  name="openid" :value="nickname">
      <input type="hidden"  name="nickname" :value="nickname">
      <input type="hidden"  name="os" :value="os">
      <input type="hidden"  name="osVersion" :value="osVersion">
      <div class="logo-wrap">
        <button type='submit' class="logo"/>
      </div>
      <div class="tips-wrap fade-in">
        <div class="tips"><span>意见反馈</span></div>
      </div>
    </form>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'ToTip',
  data () {
    return {
      os: null,
      osVersion: null
    }
  },
  created () {
    const { name, version } = this.getOsInfo()
    this.os = name
    this.osVersion = version
  },
  computed: {
    ...mapState({
      nickname: state => state.user.nickname
    })
  },
  methods: {
    // 获取操作系统信息
    getOsInfo () {
      let userAgent = navigator.userAgent.toLowerCase()
      let name = 'Unknown'
      let version = 'Unknown'
      if (userAgent.indexOf('win') > -1) {
        name = 'Windows'
        if (userAgent.indexOf('windows nt 5.0') > -1) {
          version = 'Windows 2000'
        } else if (userAgent.indexOf('windows nt 5.1') > -1 || userAgent.indexOf('windows nt 5.2') > -1) {
          version = 'Windows XP'
        } else if (userAgent.indexOf('windows nt 6.0') > -1) {
          version = 'Windows Vista'
        } else if (userAgent.indexOf('windows nt 6.1') > -1 || userAgent.indexOf('windows 7') > -1) {
          version = 'Windows 7'
        } else if (userAgent.indexOf('windows nt 6.2') > -1 || userAgent.indexOf('windows 8') > -1) {
          version = 'Windows 8'
        } else if (userAgent.indexOf('windows nt 6.3') > -1) {
          version = 'Windows 8.1'
        } else if (userAgent.indexOf('windows nt 6.2') > -1 || userAgent.indexOf('windows nt 10.0') > -1) {
          version = 'Windows 10'
        } else {
          version = 'Unknown'
        }
      } else if (userAgent.indexOf('iphone') > -1) {
        name = 'Iphone'
      } else if (userAgent.indexOf('mac') > -1) {
        name = 'Mac'
      } else if (userAgent.indexOf('x11') > -1 || userAgent.indexOf('unix') > -1 || userAgent.indexOf('sunname') > -1 || userAgent.indexOf('bsd') > -1) {
        name = 'Unix'
      } else if (userAgent.indexOf('linux') > -1) {
        if (userAgent.indexOf('android') > -1) {
          name = 'Android'
        } else {
          name = 'Linux'
        }
      } else {
        name = 'Unknown'
      }
      return {
        name,
        version
      }
    }
  }
}
</script>

<style lang="scss">
.to-tip {
  .yuntucao-link {
    position: fixed;
    bottom: 50px;
    right: 30px;
    z-index: 9999;

    .tips-wrap {
      position: relative;
      display: none;
    }

    .fade-in {
      animation: fadein 0.3s;
    }

    .tips {
      background: #4e4e4e;
      border-radius: 4px;
      position: absolute;
      left: -98px;
      top: -44px;

      &::after {
        content: " ";
        display: block;
        width: 0;
        height: 0;
        border-top: 6px solid transparent;
        border-bottom: 6px solid transparent;
        border-left: 6px solid #4e4e4e;
        position: absolute;
        right: -6px;
        top: 10px;
      }

      span {
        line-height: 32px;
        color: #fff;
        padding: 0 15px;
        font-size: 14px;
      }
    }

    .logo-wrap {
      cursor: pointer;
      opacity: 0.9;
      padding: 15px 10px 10px;
      border-radius: 20px;
      background: linear-gradient(-180deg, #dadfea, #ebedf5);
      //display: flex;
      //align-items: center;

      .logo {
        width: 32px;
        height: 28px;
        background: url("../assets/images/logo/totip.png") no-repeat 0;
      }
    }

    a {
      color: #8e9aa5;
      margin: 0 10px;
      text-decoration: none;
    }
  }

  .yuntucao-link:hover {
    .logo-wrap {
      background: #418dff;
    }

    .tips-wrap {
      display: block;
    }

    .logo {
      width: 32px;
      height: 28px;
      background: url("../assets/images/logo/tiphover.png") no-repeat 0;
    }
  }
  button {
    padding: 0;
    border: none;
    display: block;
    cursor: pointer;
  }
}
</style>
