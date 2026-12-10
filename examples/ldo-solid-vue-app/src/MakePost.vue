<script setup lang="ts">
import type { SolidContainer, SolidLeaf, SolidLeafUri } from "@ldo/connected-solid";
import { ref } from "vue";

const { mainContainer } = defineProps<{ mainContainer?: SolidContainer }>();

const message = ref("");
const selectedFile = ref<File>();

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  selectedFile.value = input.files?.[0] ?? undefined;
};

const handleSubmit = async () => {
  // Don't create a post if main container isn't present
  if (!mainContainer) return;

  // Create the container for the post
  const postContainerResult = await mainContainer.createChildAndOverwrite(
    `${globalThis.crypto.randomUUID()}/`,
  );
  // Check if there was an error
  if (postContainerResult.isError) {
    alert(postContainerResult.message);
    return;
  }

  const postContainer = postContainerResult.resource;

  // Upload Image
  let uploadedImage: SolidLeaf | undefined;
  if (selectedFile.value) {
    const result = await postContainer.uploadChildAndOverwrite(
      selectedFile.value.name as SolidLeafUri,
      selectedFile.value,
      selectedFile.value.type,
    );
    if (result.isError) {
      alert(result.message);
      await postContainer.delete();
      return;
    }
    uploadedImage = result.resource;
  }
  void uploadedImage; // process later
};
</script>

<template>
  {{ mainContainer?.uri }}
  <form @submit.prevent="handleSubmit">
    <input type="text" placeholder="Make a Post" v-model="message" />
    <input type="file" accept="image/*" @change="handleFileChange" />
    <input type="submit" value="Post" />
  </form>
</template>
