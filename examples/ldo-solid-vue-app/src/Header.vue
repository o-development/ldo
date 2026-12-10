<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { useSolidAuth } from "@ldo/solid-vue";

const { login, logout, session, ranInitialAuthCheck } = useSolidAuth();

const handleLogin = async () => {
  // Get the Solid identity provider the user should sign in to
  const idp = prompt("Enter your Solid Identity Provider", "https://solidcommunity.net");
  if (!idp) return;
  await login(idp, globalThis.location.origin + globalThis.location.pathname);
};
</script>

<template>
  <header>
    <p v-if="!ranInitialAuthCheck">Loading&hellip;</p>
    <p v-else-if="session.isActive">
      You are signed in with the webId {{ session.webId }}.
      <button @click="logout">Sign Out</button>
    </p>
    <p v-else>You are not signed in. <button @click="handleLogin">Sign In</button></p>
    <hr />
  </header>
</template>
