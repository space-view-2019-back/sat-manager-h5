<template>
  <div class="weather-container">
    <img
      v-if="weather.weaImg === 'qing'"
      src="@/assets/images/weather/qing.png"
      alt="晴"
    />
    <img
      v-else-if="weather.weaImg === 'yun'"
      src="@/assets/images/weather/yun.png"
      alt="多云"
    />
    <img
      v-else-if="weather.weaImg === 'bingbao'"
      src="@/assets/images/weather/bingbao.png"
      alt="冰雹"
    />
    <img
      v-else-if="weather.weaImg === 'shachen'"
      src="@/assets/images/weather/shachen.png"
      alt="沙尘"
    />
    <img
      v-else-if="weather.weaImg === 'yin'"
      src="@/assets/images/weather/yin.png"
      alt="阴"
    />
    <img
      v-else-if="weather.weaImg === 'yu'"
      src="@/assets/images/weather/yu.png"
      alt="雨"
    />
    <img
      v-else-if="weather.weaImg === 'xue'"
      src="@/assets/images/weather/xue.png"
      alt="雪"
    />
    <img
      v-else-if="weather.weaImg === 'lei'"
      src="@/assets/images/weather/lei.png"
      alt="雷"
    />
    <img v-else src="@/assets/images/weather/wu.png" alt="" />
    <div class="weather-detail">
      <div class="temperature">
        {{ weather.tem }}
        <span>℃</span>
      </div>
      <div class="divide"></div>
      <div class="pm">{{ weather.wea }}</div>
    </div>
  </div>
</template>

<script>
import WeatherModel from 'api/sat-basic/WeatherModel'

export default {
  data() {
    return {
      weather: {
        air: '',
        city: '',
        cityid: '',
        tem: '',
        temDay: '',
        temNight: '',
        updateTime: '',
        wea: '',
        weaImg: '',
        win: '',
        winMeter: '',
        winSpeed: '',
      },
      timer: null,
    }
  },
  methods: {
    async getCurrentWeather() {
      const res = await WeatherModel.getWeatherInfo()
      if (res?.data?.status) {
        this.weather = res.data.info || {}
        console.log(this.weather)
      }
    },
  },
  mounted() {
    this.getCurrentWeather()
    this.timer = setInterval(() => {
      this.getCurrentWeather()
    }, 1000 * 60 * 10)
  },
  beforeDestroy() {
    clearInterval(this.timer)
  },
}
</script>

<style lang="scss" scoped>
.weather-container {
  width: 125px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  img {
    height: 38px;
    object-fit: cover;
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
}
</style>
