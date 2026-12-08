// Normalizes the state manager's /api/v2/server response for the browser.

export type ServerSnapshot = {
    up: boolean;
    players: number;
    // Lower-cased EC2 instance state (pending | running | stopping | stopped | shutting-down | terminated), or null if absent.
    ec2State: string | null;
};

type RawServerResponse = {
    minecraft?: { up?: unknown; players?: unknown };
    // Accept a plain string ("stopped", "STOPPED") or an AWS InstanceState object ({ Code, Name }).
    ec2?: { state?: unknown };
};

function normalizeEc2State(raw: unknown): string | null {
    if (typeof raw === "string") return raw.toLowerCase();
    if (raw && typeof raw === "object") {
        const name = (raw as { Name?: unknown; name?: unknown }).Name ?? (raw as { name?: unknown }).name;
        if (typeof name === "string") return name.toLowerCase();
    }
    return null;
}

export function toServerSnapshot(body: unknown): ServerSnapshot {
    const result = (body ?? {}) as RawServerResponse;
    return {
        up: result.minecraft?.up === true,
        players: typeof result.minecraft?.players === "number" ? result.minecraft.players : 0,
        ec2State: normalizeEc2State(result.ec2?.state),
    };
}
