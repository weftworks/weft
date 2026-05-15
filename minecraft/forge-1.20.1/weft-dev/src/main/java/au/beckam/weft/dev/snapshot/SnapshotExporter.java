package au.beckam.weft.dev.snapshot;

import au.beckam.weft.dev.snapshot.model.*;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.MinecraftServer;
import net.minecraft.tags.TagKey;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.crafting.Recipe;
import net.minecraft.world.level.block.Block;
import net.minecraftforge.fml.loading.FMLPaths;
import net.minecraftforge.registries.ForgeRegistries;

import java.io.Writer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.Map;

public final class SnapshotExporter {
    private static final Gson GSON = new GsonBuilder()
            .setPrettyPrinting()
            .create();

    private SnapshotExporter() {
    }

    public static Path export(MinecraftServer server) {
        WeftSnapshot snapshot = createSnapshot(server);

        Path outputPath = FMLPaths.CONFIGDIR.get()
                .resolve("weft")
                .resolve("snapshot.json");

        try {
            Files.createDirectories(outputPath.getParent());

            try (Writer writer = Files.newBufferedWriter(outputPath)) {
                GSON.toJson(snapshot, writer);
            }

            return outputPath;
        } catch (Exception exception) {
            throw new RuntimeException("Failed to export Weft snapshot.", exception);
        }
    }

    public static WeftSnapshot createSnapshot(MinecraftServer server) {
        WeftSnapshot snapshot = new WeftSnapshot();

        exportItems(snapshot);
        exportBlocks(snapshot);
        exportItemTags(snapshot);
        exportBlockTags(snapshot);
        exportRecipes(server, snapshot);

        return snapshot;
    }

    private static void exportItems(WeftSnapshot snapshot) {
        ForgeRegistries.ITEMS.getEntries().stream()
                .sorted(Comparator.comparing(entry -> entry.getKey().location().toString()))
                .forEach(entry -> {
                    ResourceLocation id = entry.getKey().location();
                    Item item = entry.getValue();

                    SnapshotItem snapshotItem = new SnapshotItem();
                    snapshotItem.id = id.toString();
                    snapshotItem.translationKey = item.getDescriptionId();
                    snapshotItem.maxStackSize = item.getMaxStackSize();

                    snapshot.items.put(snapshotItem.id, snapshotItem);
                });
    }

    private static void exportBlocks(WeftSnapshot snapshot) {
        ForgeRegistries.BLOCKS.getEntries().stream()
                .sorted(Comparator.comparing(entry -> entry.getKey().location().toString()))
                .forEach(entry -> {
                    ResourceLocation id = entry.getKey().location();
                    Block block = entry.getValue();

                    SnapshotBlock snapshotBlock = new SnapshotBlock();
                    snapshotBlock.id = id.toString();
                    snapshotBlock.translationKey = block.getDescriptionId();

                    snapshot.blocks.put(snapshotBlock.id, snapshotBlock);
                });
    }

    private static void exportItemTags(WeftSnapshot snapshot) {
        for (TagKey<Item> tagKey : ForgeRegistries.ITEMS.tags().getTagNames().toList()) {
            SnapshotTag tag = new SnapshotTag();
            tag.id = tagKey.location().toString();

            ForgeRegistries.ITEMS.tags().getTag(tagKey).forEach(item -> {
                ResourceLocation itemId = ForgeRegistries.ITEMS.getKey(item);

                if (itemId != null) {
                    tag.values.add(itemId.toString());
                }
            });

            tag.values.sort(String::compareTo);
            snapshot.tags.items.put(tag.id, tag);
        }
    }

    private static void exportBlockTags(WeftSnapshot snapshot) {
        for (TagKey<Block> tagKey : ForgeRegistries.BLOCKS.tags().getTagNames().toList()) {
            SnapshotTag tag = new SnapshotTag();
            tag.id = tagKey.location().toString();

            ForgeRegistries.BLOCKS.tags().getTag(tagKey).forEach(block -> {
                ResourceLocation blockId = ForgeRegistries.BLOCKS.getKey(block);

                if (blockId != null) {
                    tag.values.add(blockId.toString());
                }
            });

            tag.values.sort(String::compareTo);
            snapshot.tags.blocks.put(tag.id, tag);
        }
    }

    private static void exportRecipes(MinecraftServer server, WeftSnapshot snapshot) {
        server.getRecipeManager().getRecipes().forEach(recipe -> {
            ResourceLocation id = recipe.getId();

            SnapshotRecipe snapshotRecipe = new SnapshotRecipe();
            snapshotRecipe.id = id.toString();
            snapshotRecipe.type = recipe.getSerializer().toString();

            ItemStack result = recipe.getResultItem(server.registryAccess());

            if (!result.isEmpty()) {
                SnapshotItemStack resultStack = new SnapshotItemStack();
                ResourceLocation resultItemId = ForgeRegistries.ITEMS.getKey(result.getItem());

                if (resultItemId != null) {
                    resultStack.item = resultItemId.toString();
                    resultStack.count = result.getCount();
                    snapshotRecipe.result = resultStack;
                }
            }

            recipe.getIngredients().forEach(ingredient -> {
                for (ItemStack stack : ingredient.getItems()) {
                    if (stack.isEmpty()) {
                        continue;
                    }

                    ResourceLocation itemId = ForgeRegistries.ITEMS.getKey(stack.getItem());

                    if (itemId != null) {
                        SnapshotIngredient snapshotIngredient = new SnapshotIngredient();
                        snapshotIngredient.type = "item";
                        snapshotIngredient.id = itemId.toString();
                        snapshotRecipe.ingredients.add(snapshotIngredient);
                    }
                }
            });

            snapshot.recipes.put(snapshotRecipe.id, snapshotRecipe);
        });
    }
}