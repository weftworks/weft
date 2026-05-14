package au.beckam.weft.runtime.registry;

import au.beckam.weft.runtime.manifest.RuntimeManifest;
import au.beckam.weft.runtime.manifest.RuntimeManifestItem;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.CreativeModeTabs;
import net.minecraft.world.item.Item;
import net.minecraftforge.event.BuildCreativeModeTabContentsEvent;
import net.minecraftforge.eventbus.api.IEventBus;
import net.minecraftforge.registries.DeferredRegister;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.RegistryObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.LinkedHashMap;
import java.util.Map;

public final class WeftItems {
    private static final Logger LOGGER = LoggerFactory.getLogger(WeftItems.class);

    private static final Map<String, DeferredRegister<Item>> REGISTERS_BY_NAMESPACE = new LinkedHashMap<>();
    private static final Map<ResourceLocation, RegistryObject<Item>> ITEMS = new LinkedHashMap<>();

    private static boolean bootstrapped = false;

    private WeftItems() {
    }

    public static void bootstrap(RuntimeManifest manifest) {
        if (bootstrapped) {
            return;
        }

        bootstrapped = true;

        for (RuntimeManifestItem manifestItem : manifest.items) {
            registerManifestItem(manifestItem);
        }

        LOGGER.info("Bootstrapped {} Weft item(s).", ITEMS.size());
    }

    public static void register(IEventBus modBus) {
        for (DeferredRegister<Item> register : REGISTERS_BY_NAMESPACE.values()) {
            register.register(modBus);
        }
    }

    public static void onCreativeTabBuild(BuildCreativeModeTabContentsEvent event) {
        if (event.getTabKey() != CreativeModeTabs.INGREDIENTS) {
            return;
        }

        for (RegistryObject<Item> item : ITEMS.values()) {
            event.accept(item.get());
        }
    }

    private static void registerManifestItem(RuntimeManifestItem manifestItem) {
        if (manifestItem == null || manifestItem.id == null || manifestItem.id.isBlank()) {
            LOGGER.warn("Skipped generated item with missing id.");
            return;
        }

        ResourceLocation id = new ResourceLocation(manifestItem.id);

        if (ITEMS.containsKey(id)) {
            LOGGER.warn("Skipped duplicate generated item id: {}", id);
            return;
        }

        DeferredRegister<Item> register = REGISTERS_BY_NAMESPACE.computeIfAbsent(
                id.getNamespace(),
                namespace -> DeferredRegister.create(ForgeRegistries.ITEMS, namespace)
        );

        int maxStackSize = clampMaxStackSize(manifestItem.maxStackSize);

        RegistryObject<Item> item = register.register(
                id.getPath(),
                () -> new Item(new Item.Properties().stacksTo(maxStackSize))
        );

        ITEMS.put(id, item);

        LOGGER.info("Registered generated Weft item: {}", id);
    }

    private static int clampMaxStackSize(int value) {
        if (value < 1) {
            return 1;
        }

        if (value > 99) {
            return 99;
        }

        return value;
    }
}