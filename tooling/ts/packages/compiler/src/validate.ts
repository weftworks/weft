import type {
    Ingredient,
    Operation,
    ResourceId,
    Snapshot
} from "@weftworks/schema";

export type DiagnosticSeverity = "error" | "warning";

export type Diagnostic = {
    severity: DiagnosticSeverity;
    message: string;
    operation: Operation;
};

export type ValidationResult = {
    diagnostics: Diagnostic[];
    hasErrors: boolean;
};

function hasItem(snapshot: Snapshot, id: ResourceId): boolean {
    return id in snapshot.items;
}

function hasBlock(snapshot: Snapshot, id: ResourceId): boolean {
    return id in snapshot.blocks;
}

function hasItemTag(snapshot: Snapshot, id: ResourceId): boolean {
    return id in snapshot.tags.items;
}

function hasBlockTag(snapshot: Snapshot, id: ResourceId): boolean {
    return id in snapshot.tags.blocks;
}

function validateIngredient(
    snapshot: Snapshot,
    ingredient: Ingredient,
    operation: Operation,
    diagnostics: Diagnostic[]
): void {
    if (ingredient.type === "item" && !hasItem(snapshot, ingredient.id)) {
        diagnostics.push({
            severity: "error",
            message: `Unknown item ingredient: ${ingredient.id}`,
            operation
        });
    }

    if (ingredient.type === "tag" && !hasItemTag(snapshot, ingredient.id)) {
        diagnostics.push({
            severity: "warning",
            message: `Unknown item tag ingredient: ${ingredient.id}`,
            operation
        });
    }
}

export function validateOperations(
    operations: Operation[],
    snapshot: Snapshot
): ValidationResult {
    const diagnostics: Diagnostic[] = [];

    for (const operation of operations) {
        if (operation.kind === "recipe.add.shaped") {
            for (const ingredient of Object.values(operation.key)) {
                validateIngredient(snapshot, ingredient, operation, diagnostics);
            }

            if (!hasItem(snapshot, operation.result.item)) {
                diagnostics.push({
                    severity: "error",
                    message: `Unknown recipe result item: ${operation.result.item}`,
                    operation
                });
            }
        }

        if (operation.kind === "recipe.remove") {
            if (operation.selector.id && !(operation.selector.id in snapshot.recipes)) {
                diagnostics.push({
                    severity: "warning",
                    message: `Cannot remove recipe by id because it does not exist in snapshot: ${operation.selector.id}`,
                    operation
                });
            }

            if (operation.selector.input && !hasItem(snapshot, operation.selector.input)) {
                diagnostics.push({
                    severity: "warning",
                    message: `Recipe remove selector references unknown input item: ${operation.selector.input}`,
                    operation
                });
            }

            if (operation.selector.output && !hasItem(snapshot, operation.selector.output)) {
                diagnostics.push({
                    severity: "warning",
                    message: `Recipe remove selector references unknown output item: ${operation.selector.output}`,
                    operation
                });
            }
        }

        if (operation.kind === "tag.modify") {
            for (const id of operation.add) {
                const exists =
                    operation.registry === "item"
                        ? hasItem(snapshot, id)
                        : hasBlock(snapshot, id);

                if (!exists) {
                    diagnostics.push({
                        severity: "error",
                        message: `Cannot add unknown ${operation.registry} to tag ${operation.id}: ${id}`,
                        operation
                    });
                }
            }

            for (const id of operation.remove) {
                const exists =
                    operation.registry === "item"
                        ? hasItem(snapshot, id)
                        : hasBlock(snapshot, id);

                if (!exists) {
                    diagnostics.push({
                        severity: "warning",
                        message: `Cannot remove unknown ${operation.registry} from tag ${operation.id}: ${id}`,
                        operation
                    });
                }
            }

            const tagExists =
                operation.registry === "item"
                    ? hasItemTag(snapshot, operation.id)
                    : hasBlockTag(snapshot, operation.id);

            if (!tagExists) {
                diagnostics.push({
                    severity: "warning",
                    message: `Tag does not exist in snapshot and will be created: ${operation.id}`,
                    operation
                });
            }
        }
    }

    return {
        diagnostics,
        hasErrors: diagnostics.some((diagnostic) => diagnostic.severity === "error")
    };
}