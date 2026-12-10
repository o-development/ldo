<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import MakePost from "./MakePost.vue";
import Post from "./Post.vue";
import { useSolidAuth } from "@ldo/solid-vue";

const { session } = useSolidAuth();
</script>

<template>
  <p v-if="!session.isActive">No blog available. Sign in first.</p>
  <template v-else>
    <MakePost />
    <hr />
    <Post />
  </template>
</template>
