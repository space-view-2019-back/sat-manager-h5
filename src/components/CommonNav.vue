<template>
  <div class="header-container">
    <div class="logo">
      <img :src="logoUrl" class="qxsj-logo" @click="goHome" alt="" />
      <div class="logo-title">
        <img :src="titleUrl" />
        <div class="sub-title">深圳航天东方红卫星有限公司卫星运管大屏</div>
        <span class="edition">Beta</span>
      </div>
    </div>
    <div class="nav">
      <div class="nav-titles">
        <div :class="{ active: isActive }">运管系统</div>
        <div @click="goDataPlatform">数据平台</div>
        <div @click="goApplicationSystem">应用系统</div>
      </div>
      <div class="nav-informations">
        <div class="edition">
          <img :src="editionUrl" alt="" />
          <div class="edition-detail">
            <div class="edition-detail-info">Edition Information</div>
            <div class="edition-detail-num">V0.02 08/08</div>
          </div>
        </div>
        <div class="divide"></div>
        <div class="componentisation">
          <div class="componentisation-info">Componentisation</div>
          <div class="componentisation-next">Next Release</div>
        </div>
      </div>
    </div>
    <div class="weather-time">
      <img :src="weatherUrl" alt="" />
      <div class="weather-detail">
        <div class="temperature">
          30
          <span>℃</span>
        </div>
        <div class="divide"></div>
        <div class="pm">雷雨</div>
      </div>
      <div class="time-detail">
        <div class="time">{{ date.timeStr }}</div>
        <div class="date">{{ date.dateStr }} &nbsp;{{ date.weekStr }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      logoUrl: require('images/logo/qxsj-transparent-logo.png'),
      titleUrl: require('images/logo/xzygjs-logo.png'),
      weatherUrl: require('images/logo/cloud-logo.png'),
      editionUrl: require('images/logo/edition.png'),
      isActive: true,
      date: {
        dateStr: '',
        timeStr: '',
        weekStr: '',
      },
    }
  },
  methods: {
    /**
     * 跳转到首页
     */
    goHome() {
      this.$router.push('/')
    },
    updateTime() {
      const [date, time] = this.$dateUtil
        .format(new Date(), 'MM/dd/yyyy HH:mm:ss')
        .split(' ')
      this.date.dateStr = date
      this.date.timeStr = time
      this.date.weekStr = this.$dateUtil.getDayOfWeek()
    },
    /**
     * 跳转到数据平台
     */
    goDataPlatform() {
      const href = 'https://satview.qxsjcloud.com/#/remoteSensing'
      window.open(href, '_blank')
    },
    /**
     * 跳转到应用系统
     */
    goApplicationSystem() {
      const href = 'http://qjhj.qxsjcloud.com/#/air'
      window.open(href, '_blank')
    },
  },
  created() {
    setInterval(() => {
      this.updateTime()
    }, 1000)
  },
}
</script>

<style lang="scss" scoped>
$color-gray: #b6b8bd;
.header-container {
  position: absolute;
  top: 0px;
  width: calc(100% - 40px);
  height: 97px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 9;
  padding: 0 20px;
  background: url('~@/assets/images/bigScreen/background-top.png') no-repeat 0;
  background-size: 100% 100%;
  .logo {
    width: 414px;
    height: 66px;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0px 8px 0px 0px;
    .qxsj-logo {
      width: 110px;
      height: 61px;
      cursor: pointer;
    }
    .logo-title {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 281px;
      height: 65px;
      margin-left: 2px;
      img {
        width: 199px;
        height: 47px;
      }
      .sub-title {
        font-size: 14px;
        letter-spacing: 0px;
        line-height: 14px;
        color: rgba(255, 255, 255, 1);
      }
      .edition {
        position: absolute;
        top: 4px;
        right: 2px;
        width: 73px;
        height: 29px;
        line-height: 29px;
        font-size: 20px;
        text-align: center;
        color: #fff;
        border-radius: 5px;
        border: 1px solid rgba(255, 255, 255, 0.5);
      }
    }
  }
  .nav {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 60px;
    .nav-titles {
      display: flex;
      align-items: center;
      font-size: 18px;
      color: $color-gray;
      & > div {
        width: 104px;
        // margin-right: 32px;
        text-align: center;
        cursor: pointer;
        &:hover {
          color: #fff;
        }
      }
      .active {
        color: #fff;
        text-shadow: 0 0 4px rgb(255, 255, 255);
      }
    }
    .nav-informations {
      display: flex;
      align-items: center;
      width: 372px;
      .edition {
        display: flex;
        align-items: center;
        img {
          width: 36px;
          height: 36px;
        }
        .edition-detail {
          margin-left: 10px;
          height: 36px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          &-info {
            color: #fff;
            font-size: 16px;
            line-height: 16px;
          }
          &-num {
            color: $color-gray;
            font-size: 14px;
            line-height: 14px;
          }
        }
      }
      .componentisation {
        margin-left: 10px;
        height: 36px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        &-info {
          color: #fff;
          font-size: 16px;
          line-height: 16px;
        }
        &-next {
          color: $color-gray;
          font-size: 14px;
          line-height: 14px;
        }
      }
      .divide {
        width: 1px;
        height: 22px;
        margin: 0 24px;
        background-color: $color-gray;
      }
    }
  }
  .weather-time {
    width: 265px;
    height: 46px;
    // background-color: purple;
    display: flex;
    align-items: center;
    justify-content: space-between;
    img {
      width: 56px;
      height: 38px;
    }
    .weather-detail {
      display: flex;
      flex-direction: column;
      width: 60px;
      color: #fff;
      .temperature {
        position: relative;
        font-size: 30px;
        line-height: 28px;
        font-family: '站酷高端黑';
        transform: scale(1, 1.1);
        transform-origin: 0 100%;
        span {
          position: absolute;
          right: 7px;
          top: 8px;
          font-family: 'Arial';
          font-size: 12px;
          line-height: 12px;
        }
      }
      .divide {
        width: 40px;
        height: 1px;
        background-color: #4c4d4f;
      }
      .pm {
        width: 40px;
        text-align: center;
        padding-top: 4px;
        font-size: 12px;
        line-height: 12px;
        color: #b3b5b7;
      }
    }
    .time-detail {
      width: 122px;
      color: #fff;
      .time {
        font-size: 30px;
        line-height: 30px;
        font-family: '站酷高端黑';
        transform: scale(1, 1.2);
        transform-origin: 0 100%;
      }
      .date {
        font-size: 14px;
        line-height: 14px;
      }
    }
  }
}
</style>
