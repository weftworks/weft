import { definePack, item } from "@weftworks/core";

export default definePack((pack) => {
    pack.items.create("example:long_stick")
        .displayName("Long Stick")
        .maxStackSize(64);

    pack.recipes.shaped("example:long_stick")
        .pattern("S")
        .pattern("S")
        .key("S", item("minecraft:stick"))
        .result(item("example:long_stick"));

    pack.recipes.remove({
        id: "minecraft:stick"
    });

    pack.tags.items("example:long_sticks")
        .add("example:long_stick")
        .remove("minecraft:stick");
});