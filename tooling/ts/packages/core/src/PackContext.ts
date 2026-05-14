import type { Operation } from "@weftworks/schema";

export class PackContext {
    private readonly operations: Operation[] = [];

    addOperation(operation: Operation): void {
        this.operations.push(operation);
    }

    upsertOperation(operation: Operation): void {
        const existingIndex = this.operations.findIndex((existing) => {
            if (existing.kind !== operation.kind) {
                return false;
            }

            if ("id" in existing && "id" in operation) {
                return existing.id === operation.id;
            }

            return false;
        });

        if (existingIndex >= 0) {
            this.operations[existingIndex] = operation;
            return;
        }

        this.operations.push(operation);
    }

    getOperations(): Operation[] {
        return [...this.operations];
    }
}