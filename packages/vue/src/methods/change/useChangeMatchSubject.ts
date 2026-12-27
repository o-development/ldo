import type {
  IConnectedLdoDataset,
  ConnectedPlugin,
  ConnectedLdoTransactionDataset,
} from "@ldo/connected";
import { write, type LdoBase } from "@ldo/ldo";
import { computed, type Ref, toValue, type MaybeRefOrGetter } from "vue";
import { createUseChangeDataset } from "./useChangeDataset";
import type { QuadMatch } from "@ldo/rdf-utils";
// import { createProxyInteractOptions } from "@ldo/jsonld-dataset-proxy";
import {
  createUseMatchSubject,
  type UseMatchSubjectOptions,
} from "../useMatchSubject";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";

export interface UseChangeMatchSubjectComposable<
  Plugins extends ConnectedPlugin[],
> {
  <Type extends LdoBase>(
    shapeType: MaybeRefOrGetter<ShapeType<Type>>,
    predicate?: MaybeRefOrGetter<QuadMatch[1] | string | undefined>,
    object?: MaybeRefOrGetter<QuadMatch[2] | string | undefined>,
    graph?: MaybeRefOrGetter<QuadMatch[3] | string | undefined>,
    options?: MaybeRefOrGetter<UseMatchSubjectOptions<Plugins>>,
  ): {
    ldo: Ref<LdSet<Type>>;
    transactionDataset: Ref<ConnectedLdoTransactionDataset<Plugins>>;
    setData: <
      OtherType extends LdoBase | LdSet<LdoBase> | undefined = undefined,
    >(
      writeResource: Plugins[number]["types"]["resource"],
      changer: (
        toChange: OtherType extends undefined ? LdSet<Type> : OtherType,
      ) => void,
      otherType?: OtherType,
    ) => void;
    resetData: () => void;
    commitData: () => ReturnType<
      ConnectedLdoTransactionDataset<Plugins>["commitToRemote"]
    >;
  };
}

/**
 * @internal
 *
 * Creates a useChangeMatchSubject composable
 */
export function createUseChangeMatchSubject<Plugins extends ConnectedPlugin[]>(
  dataset: IConnectedLdoDataset<Plugins>,
): UseChangeMatchSubjectComposable<Plugins> {
  const useChangeDataset = createUseChangeDataset(dataset);
  const useMatchSubject = createUseMatchSubject(dataset);

  /**
   * Returns a reactive list of matched subjects that can be modified and committed
   */
  return function useChangeMatchSubject<Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    predicate?: MaybeRefOrGetter<QuadMatch[1] | string | undefined>,
    object?: MaybeRefOrGetter<QuadMatch[2] | string | undefined>,
    graph?: MaybeRefOrGetter<QuadMatch[3] | string | undefined>,
    options?: MaybeRefOrGetter<UseMatchSubjectOptions<Plugins>>,
  ) {
    const resolvedDataset = computed(() => toValue(options)?.dataset);

    const {
      transactionDataset,
      setData: setDataset,
      resetData,
      commitData,
    } = useChangeDataset(resolvedDataset);

    const transactionDatasetOption = computed(() => ({
      dataset: transactionDataset.value,
    }));

    const ldObject = useMatchSubject(
      termWrapperClass,
      predicate,
      object,
      graph,
      transactionDatasetOption,
    );

    const setData = <
      OtherType extends
        | TermWrapper
        | LdSet<TermWrapper>
        | undefined = undefined,
    >(
      writeResource: Plugins[number]["types"]["resource"],
      changer: (
        toChange: OtherType extends undefined ? LdSet<Type> : OtherType,
      ) => void,
      otherType?: OtherType,
    ) => {
      setDataset((dataset) => {
        const ldObject = otherType
          ? write(writeResource.uri).usingCopy(
              createProxyInteractOptions("dataset", dataset).usingCopy(
                otherType,
              )[0],
            )[0]
          : dataset
              .usingType(toValue(termWrapperClass))
              .write(writeResource.uri)
              .matchSubject(
                toValue(predicate),
                toValue(object),
                toValue(graph),
              );

        changer(
          ldObject as OtherType extends undefined ? LdSet<Type> : OtherType,
        );
      });
    };

    return {
      ldo: ldObject,
      setData,
      resetData,
      commitData,
      transactionDataset,
    };
  };
}
