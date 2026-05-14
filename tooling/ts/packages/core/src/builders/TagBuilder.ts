import type { ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";

export class TagBuilder {
    private readonly additions: ResourceId[] = [];
    private readonly removals: ResourceId[] = [];

    constructor(
        private readonly context: PackContext,
        private readonly registry: "item" | "block",
        private readonly id: ResourceId
    ) { }

    add(...ids: ResourceId[]): this {
        this.additions.push(...ids);
        this.flush();
        return this;
    }

    remove(...ids: ResourceId[]): this {
        this.removals.push(...ids);
        this.flush();
        return this;
    }

    private flush(): void {
        this.context.addOperation({
            kind: "tag.modify",
            registry: this.registry,
            id: this.id,
            add: [...this.additions],
            remove: [...this.removals]
        });
    }
}