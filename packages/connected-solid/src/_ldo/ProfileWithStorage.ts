import type { NamedNode, Term } from "@rdfjs/types";
import {
  TermWrapper,
  LiteralAs,
  LiteralFrom,
  SetFrom,
  NamedNodeAs,
  NamedNodeFrom,
  TermAs,
  TermFrom,
} from "@rdfjs/wrapper";

export class ProfileWithStorage extends TermWrapper {
  get storage(): Set<string> {
    return SetFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/pim/space#storage",
      NamedNodeAs.string,
      NamedNodeFrom.string,
    );
  }
}
