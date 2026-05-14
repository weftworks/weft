import type { Ingredient, ItemStack } from "./ingredients";
import type { ResourceId } from "./ids";

export type LoaderKind = "forge" | "neoforge" | "fabric" | "unknown";

export type SnapshotItem = {
    id: ResourceId;
    translationKey?: string;
    maxStackSize?: number;
};

export type SnapshotBlock = {
    id: ResourceId;
    translationKey?: string;
};

export type SnapshotRecipe = {
    id: ResourceId;
    type: ResourceId;
    result?: ItemStack;
    ingredients?: Ingredient[];
    raw?: unknown;
};

export type SnapshotTag = {
    id: ResourceId;
    values: ResourceId[];
};

export type Snapshot = {
    formatVersion: 1;
    minecraftVersion: string;
    loader: LoaderKind;

    items: Record<ResourceId, SnapshotItem>;
    blocks: Record<ResourceId, SnapshotBlock>;
    recipes: Record<ResourceId, SnapshotRecipe>;

    tags: {
        items: Record<ResourceId, SnapshotTag>;
        blocks: Record<ResourceId, SnapshotTag>;
    };
};