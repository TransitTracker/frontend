<template>
  <NuxtLayout>
    <Loading />
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
useHead({
  titleTemplate: (title) =>
    title ? `${title} - Transit Tracker` : 'Transit Tracker',
})
</script>
