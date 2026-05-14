import type { ResourceId } from "./ids";

export type ItemIngredient = {
    type: "item";
    id: ResourceId;
};

export type TagIngredient = {
    type: "tag";
    id: ResourceId;
};

export type Ingredient = ItemIngredient | TagIngredient;

export type ItemStack = {
    item: ResourceId;
    count: number;
};