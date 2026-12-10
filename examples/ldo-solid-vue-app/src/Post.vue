<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import type { SolidContainer } from "@ldo/connected-solid";

const { postContainer } = defineProps<{ postContainer: SolidContainer }>();
</script>

<template>
  <div>
    <p>Container URI is {{ postContainer.uri }}</p>
  </div>
</template>
