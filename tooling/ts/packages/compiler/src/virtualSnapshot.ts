import type {
    ItemCreateOperation,
    Operation,
    Snapshot
} from "@weftworks/schema";

function isItemCreateOperation(
    operation: Operation
): operation is ItemCreateOperation {
    return operation.kind === "item.create";
}

export function createVirtualSnapshot(
    snapshot: Snapshot,
    operations: Operation[]
): Snapshot {
    const virtualSnapshot: Snapshot = {
        ...snapshot,
        items: { ...snapshot.items },
        blocks: { ...snapshot.blocks },
        recipes: { ...snapshot.recipes },
        tags: {
            items: { ...snapshot.tags.items },
            blocks: { ...snapshot.tags.blocks }
        }
    };

    for (const operation of operations) {
        if (!isItemCreateOperation(operation)) {
            continue;
        }

        virtualSnapshot.items[operation.id] = {
            id: operation.id,
            translationKey: operation.displayName
                ? `item.${operation.id.replace(":", ".")}`
                : undefined,
            maxStackSize: operation.maxStackSize ?? 64
        };
    }

    return virtualSnapshot;
}