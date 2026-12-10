<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import MakePost from "./MakePost.vue";
import Post from "./Post.vue";
import { useResource, useRootContainerFor, useSolidAuth } from "@ldo/solid-vue";
import { watch, computed } from "vue";
import type { SolidLeafUri } from "@ldo/connected-solid";

const { session } = useSolidAuth();

// find root container
const rootContainer = useRootContainerFor(
  () => session.value.webId as SolidLeafUri | undefined,
);

// get our main application container URI
const mainContainerUri = computed(
  () => rootContainer.value?.child("my-solid-app/").uri,
);
// get the reactive container and read it
const mainContainer = useResource(mainContainerUri);

// make sure our main application container exists
watch(
  mainContainerUri,
  async () => {
    await mainContainer.value?.createIfAbsent();
  },
  { immediate: true },
);
</script>

<template>
  <p v-if="!session.isActive">No blog available. Sign in first.</p>
  <template v-else>
    <MakePost :main-container="mainContainer" />
    <hr />
    <template v-for="child in mainContainer?.children()" :key="child.uri">
      <Post v-if="child.type === 'SolidContainer'" :post-container="child" />
    </template>
  </template>
</template>
