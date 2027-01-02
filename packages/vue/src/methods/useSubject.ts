import type { SubjectNode } from "@ldo/rdf-utils";
import type { LdoBuilder } from "@ldo/ldo";
import { useTrackingDataset } from "../util/useTrackingDataset";
import type { ConnectedPlugin, IConnectedLdoDataset } from "@ldo/connected";
import { computed, toValue, type MaybeRefOrGetter, type Ref } from "vue";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";

export interface UseSubjectOptions<Plugins extends ConnectedPlugin[]> {
  dataset?: IConnectedLdoDataset<Plugins>;
}

export type UseSubjectComposable<Plugins extends ConnectedPlugin[]> = {
  <Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    subject: MaybeRefOrGetter<string | SubjectNode>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ): Ref<Type>;
  <Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    subject?: MaybeRefOrGetter<string | SubjectNode | undefined>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ): Ref<Type | undefined>;
  <Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    subject?: MaybeRefOrGetter<string | SubjectNode | undefined>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ): Ref<Type | undefined>;
};

/**
 * @internal
 *
 * Creates a useSubject composable.
 */
export function createUseSubject<Plugins extends ConnectedPlugin[]>(
  dataset: IConnectedLdoDataset<Plugins>,
): UseSubjectComposable<Plugins> {
  /**
   * Returns a reactive Linked Data Object based on the provided subject.
   * Triggers a rerender if the data are updated.
   */
  return function useSubject<Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    subject?: MaybeRefOrGetter<string | SubjectNode | undefined>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ): Ref<Type | undefined> {
    const createLdo = computed(() => {
      const subjectValue = toValue(subject);
      if (!subjectValue) return undefined;
      return (builder: LdoBuilder<Type>) => builder.fromSubject(subjectValue);
    });

    return useTrackingDataset(
      termWrapperClass,
      createLdo,
      () => toValue(options)?.dataset ?? dataset,
    );
  };
}
