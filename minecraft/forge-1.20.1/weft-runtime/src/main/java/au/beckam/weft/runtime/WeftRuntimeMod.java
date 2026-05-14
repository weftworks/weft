package au.beckam.weft.runtime;

import au.beckam.weft.runtime.manifest.RuntimeManifest;
import au.beckam.weft.runtime.manifest.RuntimeManifestLoader;
import au.beckam.weft.runtime.registry.WeftItems;
import net.minecraftforge.eventbus.api.IEventBus;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;

@Mod(WeftRuntimeMod.MOD_ID)
public final class WeftRuntimeMod {
    public static final String MOD_ID = "weft_runtime";

    public WeftRuntimeMod() {
        IEventBus modBus = FMLJavaModLoadingContext.get().getModEventBus();

        RuntimeManifest manifest = RuntimeManifestLoader.load();

        WeftItems.bootstrap(manifest);
        WeftItems.register(modBus);

        modBus.addListener(WeftItems::onCreativeTabBuild);
    }
}