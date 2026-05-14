import type { ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";
import { ItemBuilder } from "../builders/ItemBuilder";

export class ItemApi {
    constructor(private readonly context: PackContext) { }

    create(id: ResourceId): ItemBuilder {
        return new ItemBuilder(this.context, id);
    }
}