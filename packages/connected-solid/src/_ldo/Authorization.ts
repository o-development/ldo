import { namedNode } from "@ldo/rdf-utils";
import type { DataFactory, Term } from "@rdfjs/types";
import {
  TermWrapper,
  SetFrom,
  OptionalFrom,
  OptionalAs,
  RequiredFrom,
  RequiredAs,
  NamedNodeAs,
  NamedNodeFrom,
} from "@rdfjs/wrapper";

export class Authorization extends TermWrapper {
  private readonly _modes = {
    Read: "http://www.w3.org/ns/auth/acl#Read",
    Write: "http://www.w3.org/ns/auth/acl#Write",
    Append: "http://www.w3.org/ns/auth/acl#Append",
    Control: "http://www.w3.org/ns/auth/acl#Control",
  } as const;
  private readonly _agentClasses = {
    Agent: "http://xmlns.com/foaf/0.1/Agent",
    AuthenticatedAgent: "http://www.w3.org/ns/auth/acl#AuthenticatedAgent",
  } as const;

  get type(): "Authorization" | undefined {
    const uri = RequiredFrom.subjectPredicate(
      this,
      "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
      NamedNodeAs.string,
    );
    if (uri === "http://www.w3.org/ns/auth/acl#Authorization")
      return "Authorization";
  }
  set type(value: "Authorization") {
    if (
      value === "Authorization" ||
      value === "http://www.w3.org/ns/auth/acl#Authorization"
    )
      RequiredAs.object(
        this,
        "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
        "http://www.w3.org/ns/auth/acl#Authorization",
        NamedNodeFrom.string,
      );
    else
      throw new Error(
        value + ' is not a valid WAC node type. Please use "Authorization".',
      );
  }

  get accessTo(): string | undefined {
    return OptionalFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#accessTo",
      NamedNodeAs.string,
    );
  }
  set accessTo(value: string | undefined) {
    OptionalAs.object(
      this,
      "http://www.w3.org/ns/auth/acl#accessTo",
      value,
      NamedNodeFrom.string,
    );
  }

  get default(): string | undefined {
    return OptionalFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#default",
      NamedNodeAs.string,
    );
  }
  set default(value: string | undefined) {
    OptionalAs.object(
      this,
      "http://www.w3.org/ns/auth/acl#default",
      value,
      NamedNodeFrom.string,
    );
  }

  get agent(): Set<string> {
    return SetFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#agent",
      NamedNodeAs.string,
      NamedNodeFrom.string,
    );
  }

  get agentGroup(): Set<string> {
    return SetFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#agentGroup",
      NamedNodeAs.string,
      NamedNodeFrom.string,
    );
  }

  get agentClass(): Set<keyof typeof this._agentClasses> {
    return SetFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#agentClass",
      namedNodeAsMap(invertDict(this._agentClasses)),
      namedNodeFromMap(this._agentClasses),
    );
  }

  get mode(): Set<keyof typeof this._modes> {
    return SetFrom.subjectPredicate(
      this,
      "http://www.w3.org/ns/auth/acl#mode",
      namedNodeAsMap(invertDict(this._modes)),
      namedNodeFromMap(this._modes),
    );
  }
}

const namedNodeAsMap = <Keys extends string, Values extends string>(
  dict: Record<Keys, Values>,
) =>
  function (term: TermWrapper) {
    const result = NamedNodeAs.string(term);

    return dict[result as Keys];
  };

const namedNodeFromMap = <Keys extends string, Values extends string>(
  dict: Record<Keys, Values>,
) =>
  function (value: Keys, factory: DataFactory): Term {
    const uri = dict[value];
    return NamedNodeFrom.string(uri, factory);
  };

function invertDict<Key extends string, Value extends string>(
  dict: Record<Key, Value>,
): Record<Value, Key> {
  return Object.fromEntries(
    Object.entries(dict).map(([key, value]) => [value, key]),
  );
}
