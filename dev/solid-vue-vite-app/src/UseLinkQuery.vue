<script setup lang="ts">
import { useLinkQuery } from "./ldo";
import { FoafProfileShapeType } from "./_ldo/foafProfile.shapeTypes";

const profile = useLinkQuery(
  FoafProfileShapeType,
  "https://timbl.solidcommunity.net/profile/card",
  "https://timbl.solidcommunity.net/profile/card#me",
  {
    name: true,
    knows: { name: true, knows: { name: true } },
  },
);
</script>

<template>
  <p v-if="!profile">Loading...</p>

  <div v-else>
    <p>Profile Name: {{ profile.name }}</p>
    <ul>
      <li
        v-for="nestedProfile of profile.knows"
        v-bind:key="nestedProfile['@id']"
      >
        {{ nestedProfile.name ?? nestedProfile["@id"] }}
        <ul>
          <li v-for="foaf of nestedProfile.knows" v-bind:key="foaf['@id']">
            {{ foaf.name ?? foaf["@id"] }}
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
