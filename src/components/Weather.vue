<template>
  <div class="weather-container">
    <img
      v-if="weather.wea.includes('SNOW')"
      src="@/assets/images/weather/xue.png"
      alt="雪"
    />
    <img
      v-else-if="weather.wea.includes('RAIN')"
      src="@/assets/images/weather/yu.png"
      alt="雨"
    />
    <img
      v-else-if="weather.wea === 'FOG'"
      src="@/assets/images/weather/wu.png"
      alt="雾"
    />
    <img
      v-else-if="['DUST', 'SAND'].includes(weather.wea)"
      src="@/assets/images/weather/shachen.png"
      alt="沙尘"
    />
    <img
      v-else-if="weather.wea.includes('HAZE')"
      src="@/assets/images/weather/mai.png"
      alt="雾霾"
    />
    <img
      v-else-if="weather.wea === 'WIND'"
      src="@/assets/images/weather/feng.png"
      alt="大风"
    />
    <img
      v-else-if="weather.wea === 'CLOUDY'"
      src="@/assets/images/weather/yin.png"
      alt="阴"
    />
    <img
      v-else-if="['PARTLY_CLOUDY_DAY', 'PARTLY_CLOUDY_NIGHT'].includes(weather.wea)"
      src="@/assets/images/weather/yun.png"
      alt="多云"
    />
    <img
      v-else-if="['CLEAR_DAY', 'CLEAR_NIGHT'].includes(weather.wea)"
      src="@/assets/images/weather/qing.png"
      alt="晴"
    />
    <div class="weather-detail">
      <div class="temperature">
        {{ getTem(weather.tem) }}
        <span>℃</span>
      </div>
      <div class="divide"></div>
      <div class="pm">{{ getWea(weather.wea) }}</div>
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
        wea: '',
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
      }
    },
    getTem(tem) {
      return Number(tem).toFixed(1)
    },
    getWea(wea) {
      const weatherPhenomena = {
        CLEAR_DAY: '晴（白天）',
        CLEAR_NIGHT: '晴（夜间）',
        PARTLY_CLOUDY_DAY: '多云（白天）',
        PARTLY_CLOUDY_NIGHT: '多云（夜间）',
        CLOUDY: '阴',
        LIGHT_HAZE: '轻度雾霾',
        MODERATE_HAZE: '中度雾霾',
        HEAVY_HAZE: '重度雾霾',
        LIGHT_RAIN: '小雨',
        MODERATE_RAIN: '中雨',
        HEAVY_RAIN: '大雨',
        STORM_RAIN: '暴雨',
        FOG: '雾',
        LIGHT_SNOW: '小雪',
        MODERATE_SNOW: '中雪',
        HEAVY_SNOW: '大雪',
        STORM_SNOW: '暴雪',
        DUST: '浮尘',
        SAND: '沙尘',
        WIND: '大风',
      }
      return weatherPhenomena[wea]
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
  width: 135px;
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
    padding: 0 4px;
    color: #fff;
    .temperature {
      position: relative;
      text-align: center;
      font-size: 30px;
      line-height: 28px;
      font-family: '站酷高端黑';
      transform: scale(1, 1.1);
      transform-origin: 0 100%;
      span {
        position: absolute;
        right: -18px;
        top: 8px;
        font-family: 'Arial';
        font-size: 12px;
        line-height: 12px;
      }
    }
    .divide {
      width: 100%;
      height: 1px;
      background-color: #4c4d4f;
    }
    .pm {
      width: 100%;
      text-align: center;
      padding-top: 4px;
      font-size: 12px;
      line-height: 12px;
      color: #b3b5b7;
    }
  }
}
</style>
