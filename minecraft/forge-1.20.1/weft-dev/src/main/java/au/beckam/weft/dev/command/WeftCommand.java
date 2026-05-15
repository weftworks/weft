package au.beckam.weft.dev.command;

import au.beckam.weft.dev.snapshot.SnapshotExporter;
import com.mojang.brigadier.CommandDispatcher;
import net.minecraft.commands.CommandSourceStack;
import net.minecraft.commands.Commands;
import net.minecraft.network.chat.Component;

import java.nio.file.Path;

public final class WeftCommand {
    private WeftCommand() {
    }

    public static void register(CommandDispatcher<CommandSourceStack> dispatcher) {
        dispatcher.register(
                Commands.literal("weft")
                        .requires(source -> source.hasPermission(2))
                        .then(
                                Commands.literal("snapshot")
                                        .executes(context -> {
                                            Path outputPath = SnapshotExporter.export(context.getSource().getServer());

                                            context.getSource().sendSuccess(
                                                    () -> Component.literal("Weft snapshot exported to " + outputPath),
                                                    false
                                            );

                                            return 1;
                                        })
                        )
        );
    }
}