import type { Operation } from "@weftworks/schema";
import { PackApi } from "./api/PackApi";
import { PackContext } from "./PackContext";


export type DefinedPack = {
    operations: Operation[];
};

export function definePack(setup: (pack: PackApi) => void): DefinedPack {
    const context = new PackContext();
    const pack = new PackApi(context);

    setup(pack);

    return {
        operations: context.getOperations()
    };
}