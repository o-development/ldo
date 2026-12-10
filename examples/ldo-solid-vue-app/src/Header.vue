<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { useResource, useSolidAuth, useSubject } from "@ldo/solid-vue";
import { SolidProfileShapeType } from "./_ldo/solidProfile.shapeTypes.ts";
import { computed } from "vue";

const { login, logout, session, ranInitialAuthCheck } = useSolidAuth();

const webIdResource = useResource(() => session.value.webId);
const profile = useSubject(SolidProfileShapeType, () => session.value.webId);

const signedInName = computed(() =>
  webIdResource.value?.isLoading()
    ? "LOADING"
    : profile.value?.fn || session.value.webId,
);

const handleLogin = async () => {
  // Get the Solid identity provider the user should sign in to
  const idp = prompt(
    "Enter your Solid Identity Provider",
    "https://solidcommunity.net",
  );
  if (!idp) return;
  await login(idp, globalThis.location.origin + globalThis.location.pathname);
};
</script>

<template>
  <header>
    <p v-if="!ranInitialAuthCheck">Loading&hellip;</p>
    <p v-else-if="session.isActive">
      You are signed in as {{ signedInName }}.
      <button @click="logout">Sign Out</button>
    </p>
    <p v-else>
      You are not signed in. <button @click="handleLogin">Sign In</button>
    </p>
    <hr />
  </header>
</template>
