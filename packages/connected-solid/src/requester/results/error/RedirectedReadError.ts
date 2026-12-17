import { type Resource, ResourceError } from "@ldo/connected";
import type { ReadResultError } from "../../requests/readResource";

/**
 * A RedirectedReadError is returned when the server redirects URI
 * to another Location and then results in ResourceError.
 */
export class RedirectedReadError<
  ResourceType extends Resource,
  RedirectResultType extends ResourceError<Resource>,
> extends ResourceError<ResourceType> {
  readonly type = "redirectedReadError";

  /**
   * @param resource - original resource
   * @param redirectResult - read result of the final resource
   */
  constructor(
    resource: ResourceType,
    public redirectResult: RedirectResultType,
  ) {
    super(
      resource,
      `Redirected request from ${resource.uri} to ${redirectResult.resource.uri} failed. See error.redirectResult for more information.`,
    );
  }
}

export function isRedirectedReadError<RT extends Resource>(
  result: ResourceError<RT>,
): result is RedirectedReadError<RT, ReadResultError<Resource>> {
  if (result.type === "redirectedReadError") return true;
  else return false;
}
