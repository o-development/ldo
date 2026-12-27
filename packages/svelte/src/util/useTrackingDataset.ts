import type { LdoBuilder } from "@ldo/ldo";
import type { LdoDataset } from "@ldo/ldo";
import { writable, type Readable } from "svelte/store";
import type { nodeEventListener } from "@ldo/subscribable-dataset";
import { onDestroy } from "svelte";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";
import { createTrackingDataset } from "@ldo/connected";

/**
 * @internal
 *
 * A hook for tracking proxies
 */
export function useTrackingDataset<Type extends TermWrapper, ReturnType>(
  termWrapperClass: ITermWrapperConstructor<Type>,
  createLdo: (builder: LdoBuilder<Type>) => ReturnType,
  dataset: LdoDataset,
): Readable<ReturnType> {
  const forceUpdateInfo: {
    set?: (item: ReturnType) => void;
    ldo?: ReturnType;
  } = {};

  const forceUpdate: nodeEventListener = () => {
    dataset.removeListenerFromAllEvents(forceUpdate);
    const builder = createTrackingDataset(dataset, forceUpdate).usingType(
      termWrapperClass,
    );
    const linkedDataObject = createLdo(builder);
    forceUpdateInfo.ldo = linkedDataObject;
    if (forceUpdateInfo.set && forceUpdateInfo.ldo)
      forceUpdateInfo.set(forceUpdateInfo.ldo);
  };
  forceUpdate({}, "", [undefined, undefined, undefined, undefined]);

  // The Svelte store
  const store = writable<ReturnType>(forceUpdateInfo.ldo, (set) => {
    forceUpdateInfo.set = set;

    return () => {
      dataset.removeListenerFromAllEvents(forceUpdate);
    };
  });

  onDestroy(() => {
    dataset.removeListenerFromAllEvents(forceUpdate);
  });

  return {
    subscribe: store.subscribe,
  };
}
