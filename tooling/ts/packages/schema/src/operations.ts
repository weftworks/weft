import type { Ingredient, ItemStack } from "./ingredients";
import type { ResourceId } from "./ids";

export type RecipeSelector = {
    id?: ResourceId;
    input?: ResourceId;
    output?: ResourceId;
};

export type RecipeRemoveOperation = {
    kind: "recipe.remove";
    selector: RecipeSelector;
};

export type ShapedRecipeOperation = {
    kind: "recipe.add.shaped";
    id: ResourceId;
    pattern: string[];
    key: Record<string, Ingredient>;
    result: ItemStack;
};

export type TagModifyOperation = {
    kind: "tag.modify";
    registry: "item" | "block";
    id: ResourceId;
    add: ResourceId[];
    remove: ResourceId[];
};

export type ItemCreateOperation = {
    kind: "item.create";
    id: ResourceId;
    displayName?: string;
    maxStackSize?: number;
    texture?: string;
};

export type Operation =
    | RecipeRemoveOperation
    | ShapedRecipeOperation
    | TagModifyOperation
    | ItemCreateOperation;