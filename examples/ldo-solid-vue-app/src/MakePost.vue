<script setup lang="ts">
import { ref } from "vue";

const message = ref("");
const selectedFile = ref<File>();

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  selectedFile.value = input.files?.[0] ?? undefined;
};

const handleSubmit = async () => {
  // TODO upload functionality
};
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <input type="text" placeholder="Make a Post" v-model="message" />
    <input type="file" accept="image/*" @change="handleFileChange" />
    <input type="submit" value="Post" />
  </form>
</template>
