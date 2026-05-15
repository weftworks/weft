package au.beckam.weft.dev;

import au.beckam.weft.dev.bridge.WeftBridgeServer;
import au.beckam.weft.dev.command.WeftCommand;
import net.minecraft.server.MinecraftServer;
import net.minecraftforge.event.RegisterCommandsEvent;
import net.minecraftforge.event.server.ServerStartedEvent;
import net.minecraftforge.event.server.ServerStoppingEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

@Mod(WeftDevMod.MOD_ID)
public final class WeftDevMod {
    public static final String MOD_ID = "weft_dev";

    private static MinecraftServer currentServer;

    public WeftDevMod() {
    }

    public static MinecraftServer getCurrentServer() {
        return currentServer;
    }

    @Mod.EventBusSubscriber(modid = MOD_ID)
    public static final class ForgeEvents {
        private ForgeEvents() {
        }

        @SubscribeEvent
        public static void onServerStarted(ServerStartedEvent event) {
            currentServer = event.getServer();
            WeftBridgeServer.start(WeftDevMod::getCurrentServer);
        }

        @SubscribeEvent
        public static void onServerStopping(ServerStoppingEvent event) {
            WeftBridgeServer.stop();
            currentServer = null;
        }

        @SubscribeEvent
        public static void onRegisterCommands(RegisterCommandsEvent event) {
            WeftCommand.register(event.getDispatcher());
        }
    }
}