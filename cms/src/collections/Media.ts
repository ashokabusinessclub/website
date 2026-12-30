import type { CollectionConfig } from "payload";
import { enforceSafeUploadName, mediaDirectory, SAFE_UPLOAD_MIME_TYPES } from "../security/media";

export const Media: CollectionConfig = {
  slug: "media",
  labels: {
    singular: "Media File",
    plural: "Media Library",
  },
  admin: {
    useAsTitle: "alt",
    defaultColumns: ["filename", "alt", "mimeType", "filesize", "updatedAt"],
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeOperation: [enforceSafeUploadName],
  },
  upload: {
    staticDir: mediaDirectory(),
    mimeTypes: [...SAFE_UPLOAD_MIME_TYPES],
    adminThumbnail: "thumbnail",
    imageSizes: [
      {
        name: "thumbnail",
        width: 300,
        height: 300,
        position: "centre",
      },
      {
        name: "card",
        width: 768,
        height: 480,
        position: "centre",
      },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      admin: {
        description: "Alternative text for accessibility and screen readers.",
      },
    },
    {
      name: "caption",
      type: "text",
      admin: {
        description: "Optional caption to display under the image.",
      },
    },
  ],
};
