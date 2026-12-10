import { createBrowserSolidVueComposables } from "@ldo/solid-vue";
import { nextGraphConnectedPlugin } from "@ldo/connected-nextgraph";

export const {
  provideBrowserSolidLdo,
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
