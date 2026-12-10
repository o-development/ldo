<script setup lang="ts">
import type {
  SolidContainer,
  SolidLeaf,
  SolidLeafUri,
} from "@ldo/connected-solid";
import { ref } from "vue";
import { PostShShapeType } from "./_ldo/post.shapeTypes.ts";
import { useLdo } from "@ldo/solid-vue";
import { set } from "@ldo/ldo";

const { mainContainer } = defineProps<{ mainContainer?: SolidContainer }>();

const message = ref("");
const selectedFile = ref<File>();

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  selectedFile.value = input.files?.[0] ?? undefined;
};

const { createData, commitData } = useLdo();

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

  // Create Post
  const indexResource = postContainer.child("index.ttl");
  // Create new data of type "Post" where the subject is the index
  // resource's uri, and write any changes to the indexResource.
  const post = createData(PostShShapeType, indexResource.uri, indexResource);
  // Set the article body
  post.articleBody = message.value;
  if (uploadedImage) {
    // Link the image URI to the Post
    post.image = { "@id": uploadedImage.uri };
  }
  // Say that the type is a "SocialMediaPosting"
  post.type = set({ "@id": "SocialMediaPosting" });
  // Add an upload date
  post.uploadDate = new Date().toISOString();
  // The commitData function handles sending the data to the Pod.
  const result = await commitData(post);
  if (result.isError) {
    alert(result.message);
  }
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
