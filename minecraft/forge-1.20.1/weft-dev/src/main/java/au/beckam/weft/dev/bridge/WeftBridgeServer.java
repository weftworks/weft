package au.beckam.weft.dev.bridge;

import au.beckam.weft.dev.snapshot.SnapshotExporter;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import net.minecraft.server.MinecraftServer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.function.Supplier;

public final class WeftBridgeServer {
    public static final int PORT = 47831;

    private static final Logger LOGGER = LoggerFactory.getLogger(WeftBridgeServer.class);
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();

    private static HttpServer server;

    private WeftBridgeServer() {
    }

    public static void start(Supplier<MinecraftServer> serverSupplier) {
        if (server != null) {
            return;
        }

        try {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", PORT), 0);
            server.setExecutor(Executors.newSingleThreadExecutor());

            server.createContext("/status", exchange -> {
                writeJson(exchange, 200, Map.of(
                        "status", "ok",
                        "name", "Weft Dev Bridge",
                        "port", PORT
                ));
            });

            server.createContext("/snapshot", exchange -> {
                MinecraftServer minecraftServer = serverSupplier.get();

                if (minecraftServer == null) {
                    writeJson(exchange, 503, Map.of(
                            "error", "Minecraft server is not ready yet."
                    ));
                    return;
                }

                Object snapshot = SnapshotExporter.createSnapshot(minecraftServer);
                writeJson(exchange, 200, snapshot);
            });

            server.createContext("/reload", exchange -> {
                if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    writeJson(exchange, 405, Map.of(
                            "error", "Method not allowed. Use POST."
                    ));
                    return;
                }

                MinecraftServer minecraftServer = serverSupplier.get();

                if (minecraftServer == null) {
                    writeJson(exchange, 503, Map.of(
                            "error", "Minecraft server is not ready yet."
                    ));
                    return;
                }

                minecraftServer.execute(() -> {
                    minecraftServer.getCommands().performPrefixedCommand(
                            minecraftServer.createCommandSourceStack(),
                            "reload"
                    );
                });

                writeJson(exchange, 200, Map.of(
                        "status", "reload_queued"
                ));
            });

            server.start();

            LOGGER.info("Weft dev bridge started at http://127.0.0.1:{}", PORT);
        } catch (Exception exception) {
            LOGGER.error("Failed to start Weft dev bridge.", exception);
        }
    }

    public static void stop() {
        if (server == null) {
            return;
        }

        server.stop(0);
        server = null;

        LOGGER.info("Weft dev bridge stopped.");
    }

    private static void writeJson(HttpExchange exchange, int statusCode, Object body) {
        try {
            byte[] bytes = GSON.toJson(body).getBytes(StandardCharsets.UTF_8);

            exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "http://localhost");
            exchange.sendResponseHeaders(statusCode, bytes.length);

            try (OutputStream outputStream = exchange.getResponseBody()) {
                outputStream.write(bytes);
            }
        } catch (Exception exception) {
            LOGGER.error("Failed to write bridge response.", exception);
        }
    }
}