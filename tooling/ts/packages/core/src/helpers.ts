import type {
    Ingredient,
    ItemStack,
    KnownItemId,
    KnownItemTagId
} from "@weftworks/schema";

export function item(id: KnownItemId, count = 1): Ingredient & ItemStack {
    return {
        type: "item",
        id,
        item: id,
        count
    };
}

export function tag(id: KnownItemTagId): Ingredient {
    return {
        type: "tag",
        id
    };
}