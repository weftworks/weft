import type { ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";
import { TagBuilder } from "../builders/TagBuilder";

export class TagApi {
    constructor(private readonly context: PackContext) { }

    items(id: ResourceId): TagBuilder {
        return new TagBuilder(this.context, "item", id);
    }

    blocks(id: ResourceId): TagBuilder {
        return new TagBuilder(this.context, "block", id);
    }
}