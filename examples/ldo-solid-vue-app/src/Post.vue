<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import EditPost from "./EditPost.vue";
import type { SolidContainer, SolidLeafUri } from "@ldo/connected-solid";
import { useResource, useSubject } from "@ldo/solid-vue";
import { PostShShapeType } from "./_ldo/post.shapeTypes.ts";
import { computed, ref, watch } from "vue";

const { postContainer } = defineProps<{ postContainer: SolidContainer }>();

const postUri = computed(() => postContainer.child("index.ttl").uri);
const postResource = useResource(postUri);
const post = useSubject(PostShShapeType, postUri);
const imageResource = useResource(
  () => post.value.image?.["@id"] as SolidLeafUri | undefined,
);
// Convert the blob into a URL to be used in the img tag
const blobUrl = ref<string | undefined>();
watch(
  imageResource,
  (resource, _, onCleanup) => {
    if (resource?.isBinary()) {
      const url = URL.createObjectURL(resource.getBlob()!);
      blobUrl.value = url;

      onCleanup(() => {
        URL.revokeObjectURL(url);
      });
    } else {
      blobUrl.value = undefined;
    }
  },
  { immediate: true },
);

const deletePost = async () => {
  await postContainer.delete();
};
</script>

<template>
  <p v-if="postResource.status.isError">{{ postResource.status.message }}</p>
  <div v-else>
    <EditPost :post-container="postContainer" />
    <img v-if="blobUrl" :src="blobUrl" :alt="post.articleBody" height="300" />
    <button @click="deletePost">Delete Post</button>
  </div>
</template>
