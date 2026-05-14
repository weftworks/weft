import type { TagModifyOperation } from "@weftworks/schema";

export function emitTag(operation: TagModifyOperation): object {
    return {
        replace: false,
        values: [
            ...operation.add,
            ...operation.remove.map((id) => ({
                id,
                required: false,
                remove: true
            }))
        ]
    };
}