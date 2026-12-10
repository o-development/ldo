<script setup lang="ts">
import { ref, computed } from "vue";
import type { SolidContainer } from "@ldo/connected-solid";
import { useResource, useChangeSubject, useSubject } from "@ldo/solid-vue";
import { PostShShapeType } from "./_ldo/post.shapeTypes";

const { postContainer } = defineProps<{ postContainer: SolidContainer }>();

const isEditing = ref(false);

// Keep postUri reactive in case the postContainer prop changes
const postUri = computed(() => postContainer.child("index.ttl").uri);
const resource = useResource(postUri);

// Get the current post data for display
const currentPost = useSubject(PostShShapeType, postUri);

// Get the editable post data using useChangeSubject
const {
  ldo: editablePost,
  setData: setPost,
  resetData: resetPost,
  commitData: commitPost,
} = useChangeSubject(PostShShapeType, postUri);

const handleInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
  if (!resource.value) return;

  setPost(resource.value, (post) => {
    post.articleBody = target.value;
  });
};

const handleSubmit = async () => {
  if (!editablePost.value) return;

  const result = await commitPost();
  if (result.isError) {
    console.error("Failed to update post:", result.message);
  } else {
    console.log("Post updated successfully!");
    isEditing.value = false;
  }
};

const handleEdit = () => {
  isEditing.value = true;
};

const handleCancel = () => {
  isEditing.value = false;
  resetPost();
};
</script>

<template>
  <p v-if="resource?.isLoading()">Loading&hellip;</p>

  <form v-else-if="isEditing" @submit.prevent="handleSubmit">
    <h3>Edit Post</h3>
    <textarea
      :value="editablePost?.articleBody || ''"
      @input="handleInput"
      placeholder="Edit your post content..."
      required
    />
    <div>
      <button type="submit">Save Changes</button>
      <button type="button" @click="handleCancel">Cancel</button>
    </div>
  </form>

  <div v-else>
    <p>{{ currentPost?.articleBody }}</p>
    <button type="button" @click="handleEdit">Edit Post</button>
  </div>
</template>
