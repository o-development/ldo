import type { TestData } from "./testData";

/**
 * VALUE SET
 *
 * value set of stems for IRIs, strings and language tags
 * see https://shex.io/shex-primer/#value-sets
 */
export const valueSetStem: TestData = {
  name: "valueSetStem",
  shexc: `
  PREFIX ex: <https://example.com/>
  PREFIX ex2: <https://example2.com/>
  ex:IssueShape {
    ex:status [ ex:~ ex2:~ ];
    ex:statusMixed [ ex:~ ex2:success ];
    ex:statusRange [ ex:~ - ex:deleted ];
    ex:mood [ @en~ @fr~ ];
  }
  `,
  sampleTurtle: `
    @prefix ex: <https://example.com/> .
    @prefix ex2: <https://example2.com/> .
    <http://example.com/issue/1>
      ex:status ex2:done;
      ex:mood "boring"@en-US.
  `,
  baseNode: "http://example.com/issue/1",
  successfulContext: {
    status: {
      "@id": "https://example.com/status",
    },
    statusMixed: {
      "@id": "https://example.com/statusMixed",
    },
    statusRange: {
      "@id": "https://example.com/statusRange",
    },
    mood: {
      "@id": "https://example.com/mood",
    },
    success: "https://example2.com/success",
  },
  successfulTypings:
    'import { LdSet, LdoJsonldContext } from "@ldo/ldo"\n\nexport interface Issue {\n    "@id"?: string;\n    "@context"?: LdoJsonldContext;\n    status: {\n        "@id": string;\n    };\n    statusMixed: {\n        "@id": string;\n    } | {\n        "@id": "success";\n    };\n    statusRange: {\n        "@id": string;\n    };\n    mood: string;\n}\n\n',
};
