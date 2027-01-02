import { GetWacRuleSuccess } from "./results/GetWacRuleSuccess";
import type { AccessModeList, WacRule } from "./WacRule";
import { WacRuleAbsent } from "./results/WacRuleAbsent";
import {
  HttpErrorResult,
  type HttpErrorResultType,
} from "../requester/results/error/HttpErrorResult";
import { NoncompliantPodError } from "../requester/results/error/NoncompliantPodError";
import type { UnexpectedResourceError } from "@ldo/connected";
import type { SolidLeaf } from "../resources/SolidLeaf";
import type { SolidContainer } from "../resources/SolidContainer";
import { guaranteeFetch } from "../util/guaranteeFetch";
import type { BasicRequestOptions } from "../requester/requests/requestOptions";
import { rawTurtleToDataset } from "../util/rdfUtils";
import { Authorization } from "../_ldo/index.js";

export type GetWacRuleError<ResourceType extends SolidContainer | SolidLeaf> =
  | HttpErrorResultType<ResourceType>
  | NoncompliantPodError<ResourceType>
  | UnexpectedResourceError<ResourceType>;

export type GetWacRuleResult<ResourceType extends SolidContainer | SolidLeaf> =
  | GetWacRuleSuccess<ResourceType>
  | GetWacRuleError<ResourceType>
  | WacRuleAbsent<ResourceType>;

type GetWacRuleOptions<ResourceType extends SolidContainer | SolidLeaf> =
  ResourceType extends SolidContainer ? { inheritable?: boolean } : never;

/**
 * Given the URI of an ACL document, return the Web Access Control (WAC) rules
 * @param aclUri: The URI for the ACL document
 * @param options: Options object to include an authenticated fetch function
 * @returns GetWacRuleResult
 */
export async function getWacRuleWithAclUri(
  aclUri: string,
  resource: SolidContainer,
  options?: BasicRequestOptions & GetWacRuleOptions<SolidContainer>,
): Promise<GetWacRuleResult<SolidContainer>>;
export async function getWacRuleWithAclUri(
  aclUri: string,
  resource: SolidLeaf,
  options?: BasicRequestOptions & GetWacRuleOptions<SolidLeaf>,
): Promise<GetWacRuleResult<SolidLeaf>>;
export async function getWacRuleWithAclUri(
  aclUri: string,
  resource: SolidLeaf | SolidContainer,
  options?: BasicRequestOptions & GetWacRuleOptions<SolidLeaf | SolidContainer>,
): Promise<GetWacRuleResult<SolidLeaf | SolidContainer>>;
export async function getWacRuleWithAclUri(
  aclUri: string,
  resource: SolidLeaf | SolidContainer,
  options?: BasicRequestOptions & GetWacRuleOptions<SolidLeaf | SolidContainer>,
): Promise<GetWacRuleResult<SolidLeaf | SolidContainer>> {
  const fetch = guaranteeFetch(options?.fetch);
  const response = await fetch(aclUri);
  const errorResult = HttpErrorResult.checkResponse(resource, response);
  if (errorResult) return errorResult;

  if (response.status === 404) {
    return new WacRuleAbsent(resource);
  }

  // Parse Turtle
  const rawTurtle = await response.text();
  const rawTurtleResult = await rawTurtleToDataset(rawTurtle, aclUri);
  if (rawTurtleResult instanceof Error)
    return new NoncompliantPodError(resource, rawTurtleResult.message);
  const dataset = rawTurtleResult;
  const authorizations = dataset
    .usingType(Authorization)
    .matchSubject(
      "http://www.w3.org/1999/02/22-rdf-syntax-ns#type",
      "http://www.w3.org/ns/auth/acl#Authorization",
    );

  const explicitAuthorizations = Array.from(authorizations).filter(
    (a) => a.accessTo === resource.uri,
  );
  const inheritableAuthorizations = Array.from(authorizations).filter(
    (a) => a.default === resource.uri,
  );

  const wacRule: WacRule = {
    public: {
      read: false,
      write: false,
      append: false,
      control: false,
    },
    authenticated: {
      read: false,
      write: false,
      append: false,
      control: false,
    },
    agent: {},
  };

  function applyAccessModesToList(
    accessModeList: AccessModeList,
    authorization: Authorization,
  ): void {
    for (const mode of authorization.mode) {
      accessModeList[mode.toLowerCase() as Lowercase<typeof mode>] = true;
    }
  }

  const effectiveAuthorizations = options?.inheritable
    ? inheritableAuthorizations
    : explicitAuthorizations;

  effectiveAuthorizations.forEach((authorization) => {
    if (authorization.agentClass.has("Agent")) {
      applyAccessModesToList(wacRule.public, authorization);
      applyAccessModesToList(wacRule.authenticated, authorization);
    }
    if (authorization.agentClass.has("AuthenticatedAgent")) {
      applyAccessModesToList(wacRule.authenticated, authorization);
    }
    authorization.agent?.forEach((agent) => {
      if (!wacRule.agent[agent]) {
        wacRule.agent[agent] = {
          read: false,
          write: false,
          append: false,
          control: false,
        };
      }
      applyAccessModesToList(wacRule.agent[agent], authorization);
    });
  });

  return new GetWacRuleSuccess(resource, wacRule);
}
