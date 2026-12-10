import type { LdoJsonldContext } from "@ldo/ldo";

/**
 * =============================================================================
 * postContext: JSONLD Context for post
 * =============================================================================
 */
export const postContext: LdoJsonldContext = {
  type: {
    "@id": "@type",
    "@isCollection": true,
  },
  SocialMediaPosting: {
    "@id": "http://schema.org/SocialMediaPosting",
    "@context": {
      type: {
        "@id": "@type",
        "@isCollection": true,
      },
      articleBody: {
        "@id": "http://schema.org/articleBody",
        "@type": "http://www.w3.org/2001/XMLSchema#string",
      },
      uploadDate: {
        "@id": "http://schema.org/uploadDate",
        "@type": "http://www.w3.org/2001/XMLSchema#date",
      },
      image: {
        "@id": "http://schema.org/image",
        "@type": "@id",
      },
      publisher: {
        "@id": "http://schema.org/publisher",
        "@type": "@id",
      },
    },
  },
  CreativeWork: {
    "@id": "http://schema.org/CreativeWork",
    "@context": {
      type: {
        "@id": "@type",
        "@isCollection": true,
      },
      articleBody: {
        "@id": "http://schema.org/articleBody",
        "@type": "http://www.w3.org/2001/XMLSchema#string",
      },
      uploadDate: {
        "@id": "http://schema.org/uploadDate",
        "@type": "http://www.w3.org/2001/XMLSchema#date",
      },
      image: {
        "@id": "http://schema.org/image",
        "@type": "@id",
      },
      publisher: {
        "@id": "http://schema.org/publisher",
        "@type": "@id",
      },
    },
  },
  Thing: {
    "@id": "http://schema.org/Thing",
    "@context": {
      type: {
        "@id": "@type",
        "@isCollection": true,
      },
      articleBody: {
        "@id": "http://schema.org/articleBody",
        "@type": "http://www.w3.org/2001/XMLSchema#string",
      },
      uploadDate: {
        "@id": "http://schema.org/uploadDate",
        "@type": "http://www.w3.org/2001/XMLSchema#date",
      },
      image: {
        "@id": "http://schema.org/image",
        "@type": "@id",
      },
      publisher: {
        "@id": "http://schema.org/publisher",
        "@type": "@id",
      },
    },
  },
  articleBody: {
    "@id": "http://schema.org/articleBody",
    "@type": "http://www.w3.org/2001/XMLSchema#string",
  },
  uploadDate: {
    "@id": "http://schema.org/uploadDate",
    "@type": "http://www.w3.org/2001/XMLSchema#date",
  },
  image: {
    "@id": "http://schema.org/image",
    "@type": "@id",
  },
  publisher: {
    "@id": "http://schema.org/publisher",
    "@type": "@id",
  },
};
