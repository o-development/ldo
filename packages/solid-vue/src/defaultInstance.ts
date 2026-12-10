import { createBrowserSolidVueComposables } from "./createBrowserSolidVueComposables";

export const {
  provideBrowserSolidLdo,
  provideDataset,
  provideSolidAuth,
  useSolidAuth,
  useDataset,
  useLdo,
  useResource,
  useSubject,
  useMatchObject,
  useMatchSubject,
  useSubscribeToResource,
  useLinkQuery,
  useChangeDataset,
  useChangeSubject,
  useChangeMatchObject,
  useChangeMatchSubject,
  useRootContainerFor,
  datasetInjectionKey,
  solidAuthInjectionKey,
} = createBrowserSolidVueComposables();
