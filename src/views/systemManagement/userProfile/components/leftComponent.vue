<template>
  <div>
    <div class="user-left-title">
      <el-avatar style="width: 104px;height: 104px"
                 src="https://img02.mockplus.cn/preview/2021-07-26/434d7fd3-b750-4863-b947-e16a360d9a19/images/%E7%94%A8%E6%88%B7%E4%B8%AD%E5%BF%83/u53.png"></el-avatar>
      <div class="user-name">
        <div>
          <span class="user-title">{{ form.username }}</span>
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconedit"></use>
          </svg>
        </div>
        <p>{{ form.nickname }}</p>
      </div>
    </div>
    <div class="user-left-list">
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconuser"></use>
        </svg>
        测控工程师
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#icontipsdepartmentup"></use>
        </svg>
        深圳东方红-总体设计部-电气工程室
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
      <div class="user-left-item">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconmobile"></use>
        </svg>
        手机: 13898986565
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#icontels"></use>
        </svg>
        座机0755-2565656
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#iconedit"></use>
        </svg>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'leftComponent',
  props: ['userForm'],
  data () {
    return {
      form: this.userForm
    }
  },
  watch: {
    userForm (newData) {
      this.form = newData
    }
  }
}
</script>

<style scoped>

</style>
