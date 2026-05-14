import type { Operation, ResourceId } from "@weftworks/schema";
import { emitDisabledRecipe, emitShapedRecipe } from "./recipes";
import { emitTag } from "./tags";

export type DatapackFile = {
    path: string;
    content: object;
};

function recipePath(id: ResourceId): string {
    const [namespace, path] = id.split(":");
    return `data/${namespace}/recipes/${path}.json`;
}

function tagPath(registry: "item" | "block", id: ResourceId): string {
    const [namespace, path] = id.split(":");
    const folder = registry === "item" ? "items" : "blocks";
    return `data/${namespace}/tags/${folder}/${path}.json`;
}

export function emitDatapackFiles(operations: Operation[]): DatapackFile[] {
    const files: DatapackFile[] = [];

    for (const operation of operations) {
        if (operation.kind === "recipe.add.shaped") {
            files.push({
                path: recipePath(operation.id),
                content: emitShapedRecipe(operation)
            });
        }

        if (operation.kind === "recipe.remove" && operation.selector.id) {
            files.push({
                path: recipePath(operation.selector.id),
                content: emitDisabledRecipe()
            });
        }

        if (operation.kind === "tag.modify") {
            files.push({
                path: tagPath(operation.registry, operation.id),
                content: emitTag(operation)
            });
        }
    }

    return files;
}