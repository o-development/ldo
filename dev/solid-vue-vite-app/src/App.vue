<script setup lang="ts">
import { provideBrowserSolidLdo } from "./ldo";
import { RouterView, RouterLink } from "vue-router";
import SolidAuth from "./UseSolidAuth.vue";

provideBrowserSolidLdo();
</script>

<template>
  <header class="header">
    <nav class="navigation">
      <RouterLink to="/">home</RouterLink>
      <RouterLink to="/use-resource">useResource</RouterLink>
      <RouterLink to="/use-solid-auth">useSolidAuth</RouterLink>
      <RouterLink to="/use-match-subject">useMatchSubject</RouterLink>
      <RouterLink to="/use-root-container-for">useRootContainerFor</RouterLink>
      <RouterLink to="/use-link-query">useLinkQuery</RouterLink>
      <RouterLink to="/use-change-dataset">useChangeDataset</RouterLink>
      <RouterLink to="/use-change-subject">useChangeSubject</RouterLink>
    </nav>

    <div class="auth">
      <SolidAuth />
    </div>
  </header>

  <main>
    <RouterView />
  </main>
</template>

<style scoped lang="css">
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  margin: 1rem;
}

.navigation,
.auth {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.navigation {
  a {
    text-decoration: none;
    font-variant: small-caps;
    cursor: pointer;

    &.router-link-exact-active {
      color: red;
    }
  }
}
</style>
