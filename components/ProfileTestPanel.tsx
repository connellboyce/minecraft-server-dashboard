'use client';

import { useState } from "react";
import ScriptableMinecraftButton from "@/components/ScriptableMinecraftButton";
import TokenBox from "@/components/TokenBox";

// TEST ONLY: calls the state manager's profile endpoints via /api/profile and shows the raw response.
function ProfileTestPanel({ mcAccessToken }: { mcAccessToken: string | undefined }) {
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ label: string; text: string } | undefined>();

    const run = async (label: string, init: RequestInit) => {
        setBusy(true);
        try {
            const response = await fetch('/api/profile', init);
            const text = await response.text();
            let pretty = text;
            try {
                pretty = JSON.stringify(JSON.parse(text), null, 2);
            } catch {
                // not JSON; show as-is
            }
            const debug = [
                `WWW-Authenticate: ${response.headers.get("www-authenticate") ?? "(none)"}`,
                `CB token scopes: ${response.headers.get("x-debug-cb-token-scope") ?? "(unknown)"}`,
                `Sent upstream: ${response.headers.get("x-debug-upstream-request") ?? "(unknown)"}`,
            ].join("\n");
            setResult({ label: `${label}: ${response.status} ${response.statusText}`, text: `${debug}\n\n${pretty || "(empty body)"}` });
        } catch (error) {
            setResult({ label: `${label}: request failed`, text: (error as Error).message });
        } finally {
            setBusy(false);
        }
    };

    const getProfile = () => run("GET /api/v2/profile", { method: "GET" });
    const linkProfile = () =>
        run("POST /api/v2/profile", {
            method: "POST",
            headers: { "X-Minecraft-Token": mcAccessToken ?? "" },
        });

    return (
        <div className="pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-12">
                <ScriptableMinecraftButton text="Get Profile" onClick={getProfile} disabled={busy} />
                <ScriptableMinecraftButton text="Link Profile" onClick={linkProfile} disabled={busy || !mcAccessToken} />
            </div>
            {result && <TokenBox label={result.label} value={result.text} />}
        </div>
    );
}

export default ProfileTestPanel;
