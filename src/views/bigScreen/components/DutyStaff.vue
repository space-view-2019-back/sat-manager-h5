<template>
  <div class="duty-staff">
    <div class="title">值班人员</div>
    <div class="title-en">[Operator] Staff on duty</div>
    <div class="person-container">
      <div class="person-detail" v-for="(item, index) in persons" :key="index">
        <div class="photo">
          <img :src="item.avatar" />
        </div>
        <div class="information">
          <div class="information-item">值班日期：{{ item.caretakerTime }}</div>
          <div class="information-item">值班人：{{ item.nickname }}</div>
          <div class="information-item">职位：{{ item.position }}</div>
          <div class="information-item">联系方式：{{ item.mobile }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    persons: {
      type: Array,
      default: () => {
        return []
      },
    },
  },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="scss" scoped>
.duty-staff {
  height: 272px;
  color: #fff;
  .title {
    font-size: 24px;
  }
  .title-en {
    color: #18fefe;
    font-size: 12px;
  }
  .person-container {
    height: 210px;
    overflow: auto;
    .person-detail {
      display: flex;
      margin-top: 6px;
      .photo {
        position: relative;
        width: 97px;
        height: 97px;
        background-color: #005252;
        img {
          width: 100%;
          height: 100%;
        }
      }
      .information {
        margin-left: 8px;
        .information-item {
          font-size: 12px;
          line-height: 20px;
          width: 145px;
          height: 20px;
          margin-bottom: 5px;
          background-color: rgba($color: #18fefe, $alpha: 0.25);
          white-space: nowrap;
          overflow-x: auto;
        }
      }
    }
  }
}
</style>
