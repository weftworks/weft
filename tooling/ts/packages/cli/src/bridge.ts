export const DEFAULT_BRIDGE_URL = "http://127.0.0.1:47831";

export async function checkBridgeStatus(
    bridgeUrl = DEFAULT_BRIDGE_URL
): Promise<void> {
    try {
        const response = await fetch(`${bridgeUrl}/status`);

        if (!response.ok) {
            const body = await response.text();

            throw new Error(
                `Weft dev bridge responded with HTTP ${response.status}: ${body}`
            );
        }
    } catch (error) {
        throw new Error(
            `Could not connect to Weft dev bridge at ${bridgeUrl}.

Make sure Minecraft is running with the weft-dev mod loaded and a world is open.

Original error:
${error instanceof Error ? error.message : String(error)}`
        );
    }
}

export async function requestBridgeReload(
    bridgeUrl = DEFAULT_BRIDGE_URL
): Promise<void> {
    const response = await fetch(`${bridgeUrl}/reload`, {
        method: "POST"
    });

    if (!response.ok) {
        const body = await response.text();

        throw new Error(
            `Failed to request Minecraft reload. HTTP ${response.status}: ${body}`
        );
    }
}