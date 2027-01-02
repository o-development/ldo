import { namedNode } from "@ldo/rdf-utils";
import type { NamedNode } from "@rdfjs/types";
import {
  TermWrapper,
  LiteralAs,
  LiteralFrom,
  OptionalFrom,
  OptionalAs,
  RequiredFrom,
  RequiredAs,
  TermAs,
  TermFrom,
  NamedNodeAs,
  NamedNodeFrom,
} from "@rdfjs/wrapper";

export class Post extends TermWrapper {
  //  schema:CreativeWork schema:Thing
  private readonly typeMap = {
    SocialMediaPosting: "http://schema.org/SocialMediaPosting" as const,
    CreativeWork: "http://schema.org/CreativeWork" as const,
    Thing: "http://schema.org/Thing" as const,
  };

  get type(): keyof typeof this.typeMap | NamedNode {
    const result = RequiredFrom.subjectPredicate(
      this,
      "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
      NamedNodeAs.string,
    );

    return (
      (Object.entries(this.typeMap).find(
        ([, value]) => value === result,
      )?.[0] as keyof typeof this.typeMap) ?? namedNode(result)
    );
  }
  set type(value: keyof typeof this.typeMap | NamedNode) {
    const v =
      typeof value === "string" ? namedNode(this.typeMap[value]) : value;

    RequiredAs.object(
      this,
      "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
      v,
      TermFrom.itself,
    );
  }

  get articleBody(): string | undefined {
    return OptionalFrom.subjectPredicate(
      this,
      "http://schema.org/articleBody",
      LiteralAs.string,
    );
  }
  set articleBody(value: string | undefined) {
    OptionalAs.object(
      this,
      "http://schema.org/articleBody",
      value,
      LiteralFrom.string,
    );
  }

  get uploadDate(): Date {
    return RequiredFrom.subjectPredicate(
      this,
      "http://schema.org/uploadDate",
      LiteralAs.date,
    );
  }
  set uploadDate(value: Date) {
    RequiredAs.object(
      this,
      "http://schema.org/uploadDate",
      value,
      LiteralFrom.date,
    );
  }

  get image(): NamedNode | undefined {
    return OptionalFrom.subjectPredicate(
      this,
      "http://schema.org/image",
      TermAs.term,
    ) as NamedNode | undefined;
  }
  set image(value: NamedNode | undefined) {
    OptionalAs.object(this, "http://schema.org/image", value, TermFrom.itself);
  }

  get publisher(): NamedNode {
    return RequiredFrom.subjectPredicate(
      this,
      "http://schema.org/publisher",
      TermAs.term,
    ) as NamedNode;
  }
  set publisher(value: NamedNode) {
    RequiredAs.object(
      this,
      "http://schema.org/publisher",
      value,
      TermFrom.itself,
    );
  }
}
