<script setup lang="ts">
</script>

<template>
  <div class="app">
    <AppHeader />
    <AppTabs />
    <FilterBar />
    <main>
      <slot />
    </main>

    <ToastUndo />
    <CritterDetailModal />
  </div>
</template>

<style scoped>
.app {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 1.5rem 1.25rem 4rem;
}
</style>
