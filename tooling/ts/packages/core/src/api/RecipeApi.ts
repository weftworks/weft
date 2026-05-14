import type { RecipeSelector, ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";
import { ShapedRecipeBuilder } from "../builders/ShapedRecipeBuilder";

export class RecipeApi {
    constructor(private readonly context: PackContext) { }

    remove(selector: RecipeSelector): void {
        this.context.addOperation({
            kind: "recipe.remove",
            selector
        });
    }

    shaped(id: ResourceId): ShapedRecipeBuilder {
        return new ShapedRecipeBuilder(this.context, id);
    }
}