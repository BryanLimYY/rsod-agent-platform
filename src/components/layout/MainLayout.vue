<template>
  <div class="main-layout">
    <AppHeader />
    <div class="layout-body">
      <AppSidebar />
      <main class="page-container">
        <router-view />
      </main>
    </div>
  </div>
</template>
<script setup>
import AppHeader from "./AppHeader.vue";
import AppSidebar from "./AppSidebar.vue";
</script>
<style lang="scss" scoped>
.main-layout {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
}
.layout-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}
.page-container {
  flex: 1;
  background: $bg-page;
  overflow-y: auto;
}
</style>
