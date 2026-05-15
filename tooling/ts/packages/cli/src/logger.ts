const useColor = process.stdout.isTTY;

function color(code: number, text: string): string {
    return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export const log = {
    step(message: string): void {
        console.log(`${color(36, "◇")} ${color(36, message)}`);
    },

    success(message: string): void {
        console.log(`${color(32, "✓")} ${message}`);
    },

    info(message: string): void {
        console.log(`${color(90, "•")} ${color(90, message)}`);
    },

    warning(message: string): void {
        console.log(`${color(33, "⚠")} ${color(33, message)}`);
    },

    error(message: string): void {
        console.log(`${color(31, "✕")} ${color(31, message)}`);
    },

    blank(): void {
        console.log("");
    }
};