import type { ResourceId } from "@weftworks/schema";
import type { PackContext } from "../PackContext";

export class ItemBuilder {
    private itemDisplayName?: string;
    private itemMaxStackSize?: number;
    private itemTexture?: string;

    constructor(
        private readonly context: PackContext,
        private readonly id: ResourceId
    ) {
        this.flush();
    }

    displayName(value: string): this {
        this.itemDisplayName = value;
        this.flush();
        return this;
    }

    texture(path: string): this {
        this.itemTexture = path;
        this.flush();
        return this;
    }

    maxStackSize(value: number): this {
        if (!Number.isInteger(value) || value < 1 || value > 99) {
            throw new Error(`maxStackSize must be an integer between 1 and 99. Received: ${value}`);
        }

        this.itemMaxStackSize = value;
        this.flush();
        return this;
    }

    private flush(): void {
        this.context.upsertOperation({
            kind: "item.create",
            id: this.id,
            displayName: this.itemDisplayName,
            maxStackSize: this.itemMaxStackSize,
            texture: this.itemTexture
        });
    }
}