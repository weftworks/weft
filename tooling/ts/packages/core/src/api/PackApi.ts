import type { PackContext } from "../PackContext";
import { ItemApi } from "./ItemApi";
import { RecipeApi } from "./RecipeApi";
import { TagApi } from "./TagApi";

export class PackApi {
    readonly items: ItemApi;
    readonly recipes: RecipeApi;
    readonly tags: TagApi;

    constructor(context: PackContext) {
        this.items = new ItemApi(context);
        this.recipes = new RecipeApi(context);
        this.tags = new TagApi(context);
    }
}