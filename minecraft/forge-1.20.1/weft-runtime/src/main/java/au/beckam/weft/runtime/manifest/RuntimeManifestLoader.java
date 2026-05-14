package au.beckam.weft.runtime.manifest;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import net.minecraftforge.fml.loading.FMLPaths;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;

public final class RuntimeManifestLoader {
    private static final Logger LOGGER = LoggerFactory.getLogger(RuntimeManifestLoader.class);
    private static final Gson GSON = new GsonBuilder().create();

    private RuntimeManifestLoader() {
    }

    public static RuntimeManifest load() {
        Path manifestPath = FMLPaths.CONFIGDIR.get()
                .resolve("weft")
                .resolve("weft.manifest.json");

        if (!Files.exists(manifestPath)) {
            LOGGER.warn("Weft runtime manifest not found at {}. No generated items will be registered.", manifestPath);
            return new RuntimeManifest();
        }

        try (Reader reader = Files.newBufferedReader(manifestPath)) {
            RuntimeManifest manifest = GSON.fromJson(reader, RuntimeManifest.class);

            if (manifest == null) {
                LOGGER.warn("Weft runtime manifest at {} was empty. No generated items will be registered.", manifestPath);
                return new RuntimeManifest();
            }

            if (manifest.items == null) {
                manifest.items = new java.util.ArrayList<>();
            }

            LOGGER.info("Loaded Weft runtime manifest from {} with {} item(s).", manifestPath, manifest.items.size());
            return manifest;
        } catch (Exception exception) {
            LOGGER.error("Failed to load Weft runtime manifest from {}.", manifestPath, exception);
            return new RuntimeManifest();
        }
    }
}