import type { ConnectedLdoDataset, ConnectedContext } from "../src/index";
import {
  AggregateError,
  ErrorResult,
  ResourceError,
  UnexpectedResourceError,
} from "../src/results/error/ErrorResult";
import { InvalidUriError } from "../src/results/error/InvalidUriError";
import type { MockConnectedPlugin } from "./mocks/MockConnectedPlugin";
import { MockResource } from "./mocks/MockResource";
import { describe, it, expect } from "vitest";

const mockConnectedContext: ConnectedContext<MockConnectedPlugin[]> = {
  dataset: {} as ConnectedLdoDataset<MockConnectedPlugin[]>,
  mock: {},
};
const mockResource = new MockResource(
  "https://example.com/",
  mockConnectedContext,
);

describe("ErrorResult", () => {
  describe("fromThrown", () => {
    it("returns an UnexpecteResourceError if a string is provided", () => {
      expect(
        UnexpectedResourceError.fromThrown(mockResource, "hello").message,
      ).toBe("hello");
    });

    it("returns an UnexpectedResourceError if an odd value is provided", () => {
      expect(UnexpectedResourceError.fromThrown(mockResource, 5).message).toBe(
        "Error of type number thrown: 5",
      );
    });
  });

  describe("AggregateError", () => {
    it("flattens aggregate errors provided to the constructor", () => {
      const err1 = UnexpectedResourceError.fromThrown(mockResource, "1");
      const err2 = UnexpectedResourceError.fromThrown(mockResource, "2");
      const err3 = UnexpectedResourceError.fromThrown(mockResource, "3");
      const err4 = UnexpectedResourceError.fromThrown(mockResource, "4");
      const aggErr1 = new AggregateError([err1, err2]);
      const aggErr2 = new AggregateError([err3, err4]);
      const finalAgg = new AggregateError([aggErr1, aggErr2]);
      expect(finalAgg.errors.length).toBe(4);
    });
  });

  describe("default messages", () => {
    class ConcreteResourceError extends ResourceError<MockResource> {
      readonly type = "concreteResourceError" as const;
    }
    class ConcreteErrorResult extends ErrorResult {
      readonly type = "concreteErrorResult" as const;
    }

    it("ResourceError falls back to a default message if none is provided", () => {
      expect(new ConcreteResourceError(mockResource).message).toBe(
        "An unknown error for https://example.com/",
      );
    });

    it("ErrorResult falls back to a default message if none is provided", () => {
      expect(new ConcreteErrorResult().message).toBe(
        "An unknown error was encountered.",
      );
    });

    it("InvalidUriError falls back to a default message if none is provided", () => {
      expect(new InvalidUriError(mockResource).message).toBe(
        "https://example.com/ is an invalid uri.",
      );
    });
  });
});
