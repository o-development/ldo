<script setup lang="ts">
import { useChangeDataset, useResource } from "./ldo";
import { namedNode, literal, quad } from "@ldo/rdf-utils";
import { triggerRef, ref } from "vue";

const { transactionDataset, setData, commitData } = useChangeDataset();

const resourceUriRef = ref("");

useResource(resourceUriRef);

const refreshDataset = () => {
  triggerRef(transactionDataset);
};

const handleCommitChanges = async () => {
  const result = await commitData();
  if (result.isError) {
    alert(
      "Failed to commit changes: " +
        result.errors.map((err) => err.type + err.message).join(" "),
    );
  } else {
    console.log("Changes committed successfully!");
  }
};

const loadDataset = async (event: SubmitEvent) => {
  const form = event.currentTarget as HTMLFormElement;
  const data = Object.fromEntries(new FormData(form)) as {
    resourceUrl: string;
  };
  console.log("data", data);
  resourceUriRef.value = data.resourceUrl;
  form.reset();

  for (let i = 0; i < 5; ++i) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    refreshDataset();
  }
};

const addQuad = (event: SubmitEvent) => {
  const form = event.currentTarget as HTMLFormElement;
  const data = Object.fromEntries(new FormData(form)) as {
    subject: string;
    predicate: string;
    object: string;
    graph?: string;
  };

  const isUrl = (text: string) => {
    try {
      new URL(text);
      return true;
    } catch {
      return false;
    }
  };

  setData((dataset) => {
    dataset.add(
      quad(
        namedNode(data.subject),
        namedNode(data.predicate),
        isUrl(data.object) ? namedNode(data.object) : literal(data.object),
        data.graph ? namedNode(data.graph) : undefined,
      ),
    );
  });
  form.reset();
};

const removeMatches = (event: SubmitEvent) => {
  const form = event.currentTarget as HTMLFormElement;
  const data = Object.fromEntries(new FormData(form)) as {
    subject?: string;
    predicate?: string;
    object?: string;
    graph?: string;
  };

  const isUrl = (text: string) => {
    try {
      new URL(text);
      return true;
    } catch {
      return false;
    }
  };

  setData((dataset) => {
    dataset.deleteMatches(
      data.subject ? namedNode(data.subject) : undefined,
      data.predicate ? namedNode(data.predicate) : undefined,
      data.object
        ? isUrl(data.object)
          ? namedNode(data.object)
          : literal(data.object)
        : undefined,
      data.graph ? namedNode(data.graph) : undefined,
    );
  });
  form.reset();
};
</script>

<template>
  Load a resource:
  <form @submit.prevent="loadDataset">
    <input
      type="url"
      required
      name="resourceUrl"
      placeholder="load resource to dataset"
    />
    <input type="submit" value="Load resource" />
  </form>

  Add a quad:
  <form @submit.prevent="addQuad">
    <input type="url" required name="subject" placeholder="subject" />
    <input type="url" required name="predicate" placeholder="predicate" />
    <input type="text" name="object" placeholder="object" />
    <input type="url" name="graph" placeholder="graph" />
    <input type="submit" value="Add quad" />
  </form>

  Remove matching quads:
  <form @submit.prevent="removeMatches">
    <input type="url" name="subject" placeholder="subject" />
    <input type="url" name="predicate" placeholder="predicate" />
    <input type="text" name="object" placeholder="object" />
    <input type="url" name="graph" placeholder="graph" />
    <input type="submit" value="Remove matches" />
  </form>

  <button @click="refreshDataset">Refresh</button>
  <button @click="handleCommitChanges">Commit Changes</button>
  <div>
    add:
    <pre>{{ transactionDataset.getChanges().added?.toString() }}</pre>
  </div>
  <div>
    remove:
    <pre>{{ transactionDataset.getChanges().removed }}</pre>
  </div>
  <div>
    dataset:
    <pre>{{ transactionDataset }}</pre>
  </div>
</template>
