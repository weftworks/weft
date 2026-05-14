import type { Ingredient, ShapedRecipeOperation } from "@weftworks/schema";

function emitIngredient(ingredient: Ingredient): object {
    if (ingredient.type === "item") {
        return { item: ingredient.id };
    }

    return { tag: ingredient.id };
}

export function emitShapedRecipe(operation: ShapedRecipeOperation): object {
    return {
        type: "minecraft:crafting_shaped",
        pattern: operation.pattern,
        key: Object.fromEntries(
            Object.entries(operation.key).map(([symbol, ingredient]) => [
                symbol,
                emitIngredient(ingredient)
            ])
        ),
        result: {
            item: operation.result.item,
            count: operation.result.count
        }
    };
}

export function emitDisabledRecipe(): object {
    return {
        type: "minecraft:crafting_shapeless",
        ingredients: [
            {
                item: "minecraft:barrier"
            }
        ],
        result: {
            item: "minecraft:air",
            count: 1
        }
    };
}