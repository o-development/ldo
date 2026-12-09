import { createBrowserSolidVueComposables } from "@ldo/solid-vue";
import { nextGraphConnectedPlugin } from "@ldo/connected-nextgraph";

export const {
  provideSolidLdo,
  useLdo,
  useSubject,
  useResource,
  useMatchSubject,
  useSolidAuth,
  useRootContainerFor,
  useLinkQuery,
  useChangeDataset,
  useChangeSubject,
} = createBrowserSolidVueComposables([nextGraphConnectedPlugin]);
