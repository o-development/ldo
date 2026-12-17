import type { UnexpectedHttpError } from "../results/error/HttpErrorResult";
import {
  HttpErrorResult,
  type HttpErrorResultType,
} from "../results/error/HttpErrorResult";
import type { DatasetRequestOptions } from "./requestOptions";
import {
  BinaryReadSuccess,
  DataReadSuccess,
  RedirectedReadSuccess,
} from "../results/success/SolidReadSuccess";
import { ContainerReadSuccess } from "../results/success/SolidReadSuccess";
import { NoncompliantPodError } from "../results/error/NoncompliantPodError";
import { guaranteeFetch } from "../../util/guaranteeFetch";
import type { Resource } from "@ldo/connected";
import { UnexpectedResourceError, AbsentReadSuccess } from "@ldo/connected";
import { checkHeadersForRootContainer } from "./checkRootContainer";
import { namedNode } from "@ldo/rdf-utils";
import type { SolidLeaf } from "../../resources/SolidLeaf";
import type { SolidContainer } from "../../resources/SolidContainer";
import {
  addRawTurtleToDataset,
  addResourceRdfToContainer,
} from "../../util/rdfUtils";
import { parseLinkHeader } from "../../getHeaders";
import { RedirectedReadError } from "../results/error/RedirectedReadError";

/**
 * All possible return values for reading a leaf
 */
export type ReadLeafResult =
  | BinaryReadSuccess
  | DataReadSuccess
  | AbsentReadSuccess<SolidLeaf>
  | RedirectedReadSuccess<SolidLeaf>
  | ReadResultError<SolidLeaf>;

/**
 * All possible return values for reading a container
 */
export type ReadContainerResult =
  | ContainerReadSuccess
  | AbsentReadSuccess<SolidContainer>
  | RedirectedReadSuccess<SolidContainer>
  | ReadResultError<SolidContainer>;

export type ReadResultErrorWithoutRedirect<ResourceType extends Resource> =
  | HttpErrorResultType<ResourceType>
  | NoncompliantPodError<ResourceType>
  | UnexpectedHttpError<ResourceType>
  | UnexpectedResourceError<ResourceType>;

/**
 * All possible errors the readResource function can return
 */
export type ReadResultError<ResourceType extends Resource> =
  | ReadResultErrorWithoutRedirect<ResourceType>
  | RedirectedReadError<
      ResourceType,
      | ReadResultErrorWithoutRedirect<SolidLeaf>
      | ReadResultErrorWithoutRedirect<SolidContainer>
    >;

/**
 * @internal
 * Reads resource at a provided URI and returns the result
 *
 * @param uri - The URI of the resource
 * @param options - Options to provide a fetch function and a local dataset to
 * update.
 * @returns ReadResult
 */
export async function readResource(
  resource: SolidLeaf,
  options?: DatasetRequestOptions,
): Promise<ReadLeafResult>;
export async function readResource(
  resource: SolidContainer,
  options?: DatasetRequestOptions,
): Promise<ReadContainerResult>;
export async function readResource(
  resource: SolidLeaf | SolidContainer,
  options?: DatasetRequestOptions,
): Promise<ReadLeafResult | ReadContainerResult>;
export async function readResource(
  resource: SolidLeaf | SolidContainer,
  options?: DatasetRequestOptions,
): Promise<ReadLeafResult | ReadContainerResult> {
  try {
    const fetch = guaranteeFetch(options?.fetch);
    // Fetch options to determine the document type
    const response = await fetch(resource.uri, {
      headers: { accept: "text/turtle, */*" },
    });

    // handle redirects
    if (response.redirected && resource.uri !== response.url) {
      if (options?.dataset) {
        options.dataset.deleteMatches(
          undefined,
          undefined,
          undefined,
          namedNode(resource.uri),
        );
      }

      // @ts-expect-error TODO fix this access of protected property
      const redirectedResource = resource.context.dataset.getResource(
        response.url,
      );

      if (redirectedResource.type === "InvalidIdentifierResource")
        throw new Error("Unexpected invalid identifier");
      const result = await processResponse(
        redirectedResource,
        response,
        options,
      );

      if (result.isError) {
        // this strange repetition narrows and splits the return types
        if (resource.type === "SolidContainer")
          return new RedirectedReadError(resource, result);
        else return new RedirectedReadError(resource, result);
      } else {
        // this strange repetition narrows and splits the return types
        if (resource.type === "SolidContainer")
          return new RedirectedReadSuccess(resource, false, result);
        else return new RedirectedReadSuccess(resource, false, result);
      }
    } else {
      return await processResponse(resource, response, options);
    }

    async function processResponse<
      ResourceType extends SolidLeaf | SolidContainer,
    >(
      resource: ResourceType,
      response: Response,
      options?: DatasetRequestOptions,
    ) {
      if (response.status === 404) {
        // Clear existing data if present
        if (options?.dataset) {
          options.dataset.deleteMatches(
            undefined,
            undefined,
            undefined,
            namedNode(resource.uri),
          );
        }

        return new AbsentReadSuccess(resource, false) as
          | AbsentReadSuccess<SolidLeaf>
          | AbsentReadSuccess<SolidContainer>;
      }
      const httpErrorResult = HttpErrorResult.checkResponse(resource, response);
      if (httpErrorResult)
        return httpErrorResult as
          | HttpErrorResultType<SolidLeaf>
          | HttpErrorResultType<SolidContainer>;

      // Add this resource to the container
      if (options?.dataset) {
        addResourceRdfToContainer(resource.uri, options.dataset);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType) {
        return new NoncompliantPodError(
          resource,
          "Resource requests must return a content-type header.",
        ) as
          | NoncompliantPodError<SolidContainer>
          | NoncompliantPodError<SolidLeaf>;
      }

      if (contentType.startsWith("text/turtle")) {
        // Parse Turtle
        const rawTurtle = await response.text();
        if (options?.dataset) {
          const result = await addRawTurtleToDataset(
            rawTurtle,
            options.dataset,
            resource.uri,
          );

          if (result)
            return new NoncompliantPodError(resource, result.message) as
              | NoncompliantPodError<SolidLeaf>
              | NoncompliantPodError<SolidContainer>;
        }
        if (resource.type === "SolidContainer") {
          const result = checkHeadersForRootContainer(
            resource,
            parseLinkHeader(response.headers, response.url),
          );
          return new ContainerReadSuccess(
            resource,
            false,
            result.isRootContainer,
          );
        }
        return new DataReadSuccess(resource as SolidLeaf, false);
      } else {
        // Load Blob
        const blob = await response.blob();
        return new BinaryReadSuccess(
          resource as SolidLeaf,
          false,
          blob,
          contentType,
        );
      }
    }
  } catch (err) {
    return UnexpectedResourceError.fromThrown(resource, err) as
      | UnexpectedResourceError<SolidLeaf>
      | UnexpectedResourceError<SolidContainer>;
  }
}
