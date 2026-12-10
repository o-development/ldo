<script setup lang="ts">
import { useSolidAuth } from "./ldo";

const { session, login, logout, ranInitialAuthCheck } = useSolidAuth();

const handleLogin = async () => {
  const idp = prompt(
    "Please select your identity provider:",
    "https://solidcommunity.net",
  );

  try {
    if (!idp) throw new Error("No identity provider specified.");
    new URL(idp);
    console.log(
      "LOGIN",
      globalThis.location.origin + globalThis.location.pathname,
    );
    await login(idp, globalThis.location.origin + globalThis.location.pathname);
  } catch (e) {
    console.error(e, "AUTH ERROR");
    const message = e instanceof Error ? e.message : "Unexpected Error";
    alert(`${message} Please specify a valid URL of your identity provider.`);
  }
};
</script>

<template>
  <div v-if="session.isActive">
    {{ session.webId }}
  </div>

  <div v-if="!ranInitialAuthCheck">CHECKING AUTH</div>
  <button @click="logout" v-else-if="session.isActive">Sign out</button>
  <button @click="handleLogin" v-else>Sign in</button>
</template>
