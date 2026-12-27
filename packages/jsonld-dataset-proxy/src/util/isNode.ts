import type { NamedNode, BlankNode } from "@rdfjs/types";

/**
 * Structural type guard for NamedNode. Checks only `termType` and typeof `value`.
 */
export function isNamedNode(value: unknown): value is NamedNode {
  return (
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value.termType === "NamedNode" &&
    "value" in value &&
    typeof value.value === "string"
  );
}

/**
 * Structural type guard for BlankNode. Checks only `termType` and typeof `value`.
 */
export function isBlankNode(value: unknown): value is BlankNode {
  return (
    typeof value === "object" &&
    value !== null &&
    "termType" in value &&
    value.termType === "BlankNode" &&
    "value" in value &&
    typeof value.value === "string"
  );
}
