import { DatasetWrapper } from "@rdfjs/wrapper";
import { Authorization } from "./Authorization.js";

export class Dataset extends DatasetWrapper {
  get authorization() {
    return this.instancesOf(
      "http://www.w3.org/ns/auth/acl#Authorization",
      Authorization,
    );
  }
}
