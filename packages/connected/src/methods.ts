import { type GraphWriteDataset, type LdoBase, getDataset } from "@ldo/ldo";
import type { Quad } from "@rdfjs/types";
// import { _proxyContext, getProxyFromObject } from "@ldo/jsonld-dataset-proxy";
import type { SubscribableDataset } from "@ldo/subscribable-dataset";
import type { Resource } from "./Resource";
import type { ConnectedLdoTransactionDataset } from "./ConnectedLdoTransactionDataset";
import type {
  AggregateSuccess,
  SuccessResult,
} from "./results/success/SuccessResult";
import type { AggregateError, ErrorResult } from "./results/error/ErrorResult";
import type { TermWrapper, ITermWrapperConstructor } from "@rdfjs/wrapper";
import type { SolidConnectedPlugin } from "@ldo/connected-solid";
import type { ConnectedLdoDataset } from "./ConnectedLdoDataset.js";
import type { SubjectNode } from "@ldo/rdf-utils";

// /**
//  * Begins tracking changes to eventually commit.
//  *
//  * @param input - A linked data object to track changes on
//  * @param resource - A resource that all additions will eventually be committed to
//  * @param additionalResources - Any additional resources that changes will eventually be committed to
//  *
//  * @returns A transactable Linked Data Object
//  *
//  * @example
//  * ```typescript
//  * import { changeData } from "@ldo/connected";
//  *
//  * // ...
//  *
//  * const profile = connectedLdoDataset
//  *   .using(ProfileShapeType)
//  *   .fromSubject("https://example.com/profile#me");
//  * const resource = connectedLdoDataset.getResource("https://example.com/profile");
//  *
//  * const cProfile = changeData(profile, resource);
//  * cProfile.name = "My New Name";
//  * const result = await commitData(cProfile);
//  * ```
//  */
export function changeData<Type extends TermWrapper>(
  input: Type,
  resource: Resource,
  ...additionalResources: Resource[]
): Type {
  // get base dataset from the input wrapper object
  let base = ((input.dataset as GraphWriteDataset).writeBase ??
    input.dataset) as
    | ConnectedLdoDataset<[]>
    | ConnectedLdoTransactionDataset<[]>;

  if ("commitToRemote" in base) {
    if (base.hasChanges()) throw new Error("Object has uncommitted changes");
    base = base.parentDataset as ConnectedLdoDataset<[]>;
  }

  // start a new transaction
  return base
    .startTransaction()
    .usingType(input.constructor as ITermWrapperConstructor<Type>)
    .write(...[resource, ...additionalResources].map((r) => r.uri))
    .fromSubject(input as unknown as SubjectNode);
}

// /**
//  * Commits the transaction to the global dataset, syncing all subscribing
//  * components and connected Pods
//  *
//  * @param input - A transactable linked data object
//  *
//  * @example
//  * ```typescript
//  * import { changeData } from "@ldo/connected";
//  *
//  * // ...
//  *
//  * const profile = connectedLdoDataset
//  *   .using(ProfileShapeType)
//  *   .fromSubject("https://example.com/profile#me");
//  * const resource = connectedLdoDataset.getResource("https://example.com/profile");
//  *
//  * const cProfile = changeData(profile, resource);
//  * cProfile.name = "My New Name";
//  * const result = await commitData(cProfile);
//  * ```
//  */
export async function commitData(
  input: TermWrapper,
): Promise<AggregateSuccess<SuccessResult> | AggregateError<ErrorResult>> {
  //   const transactionDataset = getDataset(
  //     input,
  //   ) as ConnectedLdoTransactionDataset<[]>;
  const transactionDataset = (input.dataset as GraphWriteDataset)
    .writeBase as ConnectedLdoTransactionDataset<[]>;
  const result = await transactionDataset.commitToRemote();
  if (result.isError) return result;
  // Take the LdoProxy out of commit mode. This uses hidden methods of JSONLD-DATASET-PROXY
  //   const proxy = getProxyFromObject(input);
  //   proxy[_proxyContext] = proxy[_proxyContext].duplicate({
  //     dataset: proxy[_proxyContext].state
  //       .parentDataset as SubscribableDataset<Quad>,
  //   });
  return result;
}
