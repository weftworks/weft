import type { Ingredient, ItemStack, ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";

export class ShapedRecipeBuilder {
    private readonly patternRows: string[] = [];
    private readonly keys: Record<string, Ingredient> = {};

    constructor(
        private readonly context: PackContext,
        private readonly id: ResourceId
    ) { }

    pattern(row: string): this {
        this.patternRows.push(row);
        return this;
    }

    key(symbol: string, ingredient: Ingredient): this {
        if (symbol.length !== 1) {
            throw new Error(`Recipe key symbol must be exactly one character. Received: "${symbol}"`);
        }

        this.keys[symbol] = ingredient;
        return this;
    }

    result(result: ItemStack): void {
        this.context.addOperation({
            kind: "recipe.add.shaped",
            id: this.id,
            pattern: this.patternRows,
            key: this.keys,
            result
        });
    }
}