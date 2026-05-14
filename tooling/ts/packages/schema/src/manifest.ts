import type { ResourceId } from "./ids";

export type RuntimeManifestItem = {
    id: ResourceId;
    displayName?: string;
    maxStackSize: number;
};

export type RuntimeManifest = {
    formatVersion: 1;
    items: RuntimeManifestItem[];
};