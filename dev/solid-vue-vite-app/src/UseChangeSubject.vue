<script setup lang="ts">
import { useChangeSubject, useResource } from "./ldo";
import { FoafProfileShapeType } from "./_ldo/foafProfile.shapeTypes";
import { ref } from "vue";

const subjectRef = ref("");
const resourceRef = ref("");
const resource = useResource(resourceRef);
const { ldo, setData, commitData, transactionDataset } = useChangeSubject(
  FoafProfileShapeType,
  subjectRef,
);

const handleSubmit = async () => {
  const result = await commitData();
  if (result.isError) {
    console.error("Failed to update profile:", result.message);
  } else {
    console.log("Profile updated successfully!");
  }
};

const handleInput = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (!resource.value) return;
  if (resource.value.type === "InvalidIdentifierResource") return;

  setData(resource.value, (cProfile) => {
    cProfile.name = target.value;
  });
};
</script>

<template>
  <label
    >Resource: <input type="url" name="resource" required v-model="resourceRef"
  /></label>
  <br />
  <label
    >Subject: <input type="url" name="subject" required v-model="subjectRef"
  /></label>

  <form @submit.prevent="handleSubmit">
    <input type="text" :value="ldo?.name || ''" @input="handleInput" />
    <input type="submit" />
  </form>

  <div>
    add:
    <pre>{{ transactionDataset.getChanges().added?.toString() }}</pre>
  </div>
  <div>
    remove:
    <pre>{{ transactionDataset.getChanges().removed?.toString() }}</pre>
  </div>
</template>
