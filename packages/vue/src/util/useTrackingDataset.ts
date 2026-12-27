import type { LdoBuilder } from "@ldo/ldo";
import type { LdoDataset } from "@ldo/ldo";
import { createTrackingDataset } from "@ldo/connected";
import {
  type MaybeRefOrGetter,
  type Ref,
  shallowRef,
  toValue,
  triggerRef,
  watch,
} from "vue";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";

/**
 * @internal
 *
 * A composable for tracking proxies.
 */
export function useTrackingDataset<Type extends TermWrapper, ReturnType>(
  termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
  createLdo: MaybeRefOrGetter<(builder: LdoBuilder<Type>) => ReturnType>,
  dataset: MaybeRefOrGetter<LdoDataset>,
): Ref<ReturnType>;
export function useTrackingDataset<Type extends TermWrapper, _ReturnType>(
  termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
  createLdo: MaybeRefOrGetter<undefined>,
  dataset: MaybeRefOrGetter<LdoDataset>,
): Ref<undefined>;
export function useTrackingDataset<Type extends TermWrapper, ReturnType>(
  termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
  createLdo: MaybeRefOrGetter<
    ((builder: LdoBuilder<Type>) => ReturnType) | undefined
  >,
  dataset: MaybeRefOrGetter<LdoDataset>,
): Ref<ReturnType | undefined>;
export function useTrackingDataset<Type extends TermWrapper, ReturnType>(
  termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
  createLdo: MaybeRefOrGetter<
    ((builder: LdoBuilder<Type>) => ReturnType) | undefined
  >,
  dataset: MaybeRefOrGetter<LdoDataset>,
): Ref<ReturnType | undefined> {
  const linkedDataObject = shallowRef<ReturnType>() as Ref<
    ReturnType | undefined
  >;

  const forceUpdate = () => {
    triggerRef(linkedDataObject);
  };

  watch(
    [
      () => toValue(termWrapperClass),
      () => toValue(createLdo),
      () => toValue(dataset),
    ],
    (
      [currentTermWrapperClass, currentCreateLdo, currentDataset],
      _,
      onCleanup,
    ) => {
      onCleanup(() => {
        currentDataset.removeListenerFromAllEvents(forceUpdate);
      });

      console.log("**************");

      const builder = createTrackingDataset(
        currentDataset,
        forceUpdate,
      ).usingType(currentTermWrapperClass);
      linkedDataObject.value = currentCreateLdo?.(builder);
    },
    { immediate: true },
  );

  return linkedDataObject;
}
