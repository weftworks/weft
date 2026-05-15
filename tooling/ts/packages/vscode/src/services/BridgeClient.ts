export type Snapshot = {
    items?: Record<string, unknown>;
    blocks?: Record<string, unknown>;
    recipes?: Record<string, unknown>;
    tags?: {
        items?: Record<string, unknown>;
        blocks?: Record<string, unknown>;
    };
};

export class BridgeClient {
    constructor(private readonly bridgeUrl = "http://127.0.0.1:47831") { }

    async getStatus(): Promise<boolean> {
        try {
            const response = await fetch(`${this.bridgeUrl}/status`);
            return response.ok;
        } catch {
            return false;
        }
    }

    async getSnapshot(): Promise<Snapshot | undefined> {
        try {
            const response = await fetch(`${this.bridgeUrl}/snapshot`);

            if (!response.ok) {
                return undefined;
            }

            return (await response.json()) as Snapshot;
        } catch {
            return undefined;
        }
    }
}