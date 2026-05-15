import { definePack, item, tag } from "./.weft/api";

export default definePack((pack) => {
  pack.items.create("example:long_stick")
    .displayName("Long Stick")
    .maxStackSize(64);

  pack.tags.items("example:long_sticks").add("example:long_stick");

  // pack.recipes.shaped("example:long_stick_recipe")
  //   .pattern("A")
  //   .key("A", tag("exa"));
});