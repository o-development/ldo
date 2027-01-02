import type {
  IConnectedLdoDataset,
  ConnectedPlugin,
  ConnectedLdoTransactionDataset,
} from "@ldo/connected";
import { type LdSet, write, type LdoBase, type ShapeType } from "@ldo/ldo";
import { computed, type Ref, toValue, type MaybeRefOrGetter } from "vue";
import { createUseChangeDataset } from "./useChangeDataset";
import type { SubjectNode } from "@ldo/rdf-utils";
import { createUseSubject, type UseSubjectOptions } from "../useSubject";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";

export interface UseChangeSubjectComposable<Plugins extends ConnectedPlugin[]> {
  <Type extends LdoBase>(
    shapeType: MaybeRefOrGetter<ShapeType<Type>>,
    subject: MaybeRefOrGetter<string | SubjectNode | undefined>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ): {
    ldo: Ref<Type | undefined>;
    transactionDataset: Ref<ConnectedLdoTransactionDataset<Plugins>>;
    setData: <
      OtherType extends LdoBase | LdSet<LdoBase> | undefined = undefined,
    >(
      writeResource: Plugins[number]["types"]["resource"],
      changer: (
        toChange: OtherType extends undefined ? Type : OtherType,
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
 * Creates a useChangeSubject composable.
 */
export function createUseChangeSubject<Plugins extends ConnectedPlugin[]>(
  dataset: IConnectedLdoDataset<Plugins>,
): UseChangeSubjectComposable<Plugins> {
  const useChangeDataset = createUseChangeDataset(dataset);
  const useSubject = createUseSubject(dataset);

  /**
   * Returns a reactive subject that can be modified and committed
   */
  return function useChangeSubject<Type extends TermWrapper>(
    termWrapperClass: MaybeRefOrGetter<ITermWrapperConstructor<Type>>,
    subject: MaybeRefOrGetter<string | SubjectNode | undefined>,
    options?: MaybeRefOrGetter<UseSubjectOptions<Plugins>>,
  ) {
    const resolvedDataset = computed(() => toValue(options)?.dataset);

    const {
      transactionDataset,
      setData: setDataset,
      resetData,
      commitData,
    } = useChangeDataset(resolvedDataset);

    const subjectTransactionDataset = computed(() => ({
      dataset: transactionDataset.value,
    }));

    console.log("***;***************3");

    const ldObject = useSubject(
      termWrapperClass,
      subject,
      subjectTransactionDataset,
    );

    console.log("******************4");

    const setData = <
      OtherType extends TermWrapper | Set<TermWrapper> | undefined = undefined,
    >(
      writeResource: Plugins[number]["types"]["resource"],
      changer: (
        toChange: OtherType extends undefined ? Type : OtherType,
      ) => void,
      otherType?: OtherType,
    ) => {
      const subjectValue = toValue(subject);
      if (!subjectValue) return;
      setDataset((dataset) => {
        console.log("*****************2");
        const ldObject = otherType
          ? // write(writeResource.uri).usingCopy(
            //   createProxyInteractOptions("dataset", dataset).usingCopy(
            //     otherType,
            //   )[0],
            // )[0]
            dataset
              .usingType(otherType.constructor)
              .write(writeResource.uri)
              .fromSubject(otherType)
          : dataset
              .usingType(toValue(termWrapperClass))
              .write(writeResource.uri)
              .fromSubject(subjectValue);

        changer(ldObject as OtherType extends undefined ? Type : OtherType);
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
