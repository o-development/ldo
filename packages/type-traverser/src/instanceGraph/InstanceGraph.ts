import { MultiMap } from "../transformer/transformerSubTraversers/util/MultiMap";
import type { TraverserTypes } from "../traverser/TraverserTypes";
import {
  createInstanceNodeFor,
  type InstanceNodeFor,
} from "./nodes/createInstanceNodeFor";
import type { TraverserDefinitions } from "../traverser/TraverserDefinition";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class InstanceGraph<Types extends TraverserTypes<any>> {
  protected objectMap: MultiMap<
    object,
    keyof Types,
    InstanceNodeFor<Types, keyof Types>
  > = new MultiMap();
  public readonly traverserDefinitions: TraverserDefinitions<Types>;

  constructor(traverserDefinitions: TraverserDefinitions<Types>) {
    this.traverserDefinitions = traverserDefinitions;
  }

  getNodeFor<TypeName extends keyof Types>(
    instance: unknown,
    typeName: TypeName,
  ): InstanceNodeFor<Types, TypeName> {
    let potentialNode: InstanceNodeFor<Types, TypeName> | undefined;
    // Skip the cache for Primitive Nodes
    const isCacheable =
      this.traverserDefinitions[typeName].kind !== "primitive" &&
      typeof instance === "object" &&
      instance != null;

    if (isCacheable) {
      potentialNode = this.objectMap.get(instance, typeName) as
        | InstanceNodeFor<Types, TypeName>
        | undefined;
    }
    if (potentialNode) return potentialNode;
    const newNode = createInstanceNodeFor(instance, typeName, this);
    if (isCacheable) {
      this.objectMap.set(
        instance,
        typeName,
        newNode as unknown as InstanceNodeFor<Types, keyof Types>,
      );
    }
    newNode._recursivelyBuildChildren();
    return newNode;
  }
}
