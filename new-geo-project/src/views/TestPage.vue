<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>{{ message }}</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      message: 'Hello Vue 2!'
    }
  },
  created() {
    console.log('TestPage created')
  }
}
</script>

<style scoped>
.test-page {
  padding: 24px;
}
</style>