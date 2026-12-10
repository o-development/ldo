<script setup lang="ts">
import Header from "./Header.vue";
import Blog from "./Blog.vue";
import { provideBrowserSolidLdo } from "@ldo/solid-vue";

provideBrowserSolidLdo();
</script>

<template>
  <div class="app">
    <Header />
    <Blog />
  </div>
</template>
