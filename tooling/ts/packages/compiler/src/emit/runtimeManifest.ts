import type {
    ItemCreateOperation,
    Operation,
    RuntimeManifest
} from "@weftworks/schema";

function isItemCreateOperation(
    operation: Operation
): operation is ItemCreateOperation {
    return operation.kind === "item.create";
}

export function emitRuntimeManifest(operations: Operation[]): RuntimeManifest {
    return {
        formatVersion: 1,
        items: operations
            .filter(isItemCreateOperation)
            .map((operation) => ({
                id: operation.id,
                displayName: operation.displayName,
                maxStackSize: operation.maxStackSize ?? 64,
                texture: operation.texture
            }))
    };
}