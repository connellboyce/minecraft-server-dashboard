'use client';

import MinecraftServerListItem, { ServerDisplayStatus } from "@/components/MinecraftServerListItem";
import MinecraftButton from "@/components/MinecraftButton";
import ScriptableMinecraftButton from "@/components/ScriptableMinecraftButton";
import { useCallback, useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import type { ServerSnapshot } from "@/lib/serverState";

// Polling only runs while the server is transitioning (Starting.../Stopping...); steady states are checked once on load.
const POLL_INTERVAL_MS = 5_000;
// Right after Start/Stop, EC2 can still report the old state for a few seconds. For this long we keep
// showing "Starting..."/"Stopping..." while it still reports the old state, so the view doesn't flicker back.
const ACTION_GRACE_MS = 60_000;

type PendingAction = { kind: "start" | "stop"; at: number };

function statusFromSnapshot({ up, ec2State }: ServerSnapshot): ServerDisplayStatus {
    switch (ec2State) {
        case "pending": return "starting";
        case "running": return up ? "online" : "starting"; // instance is up, Minecraft still booting
        case "stopping":
        case "shutting-down": return "stopping";
        case "stopped": return "offline";
        // Missing or unrecognised state: go by Minecraft itself. "error" is reserved for failed requests.
        default: return up ? "online" : "offline";
    }
}

// Applies a recent Start/Stop click on top of what the server reports.
function applyPendingAction(reported: ServerDisplayStatus, pending: PendingAction | null): { status: ServerDisplayStatus; stillPending: boolean } {
    if (!pending || Date.now() - pending.at > ACTION_GRACE_MS) return { status: reported, stillPending: false };
    if (pending.kind === "start" && reported === "offline") return { status: "starting", stillPending: true };
    if (pending.kind === "stop" && reported === "online") return { status: "stopping", stillPending: true };
    return { status: reported, stillPending: false };
}

export default function Manage() {
    const [status, setStatus] = useState<ServerDisplayStatus>("pinging");
    const [playerCount, setPlayerCount] = useState(0);
    const pendingAction = useRef<PendingAction | null>(null);
    const inFlight = useRef(false);
    const signedOut = useRef(false);

    const handleUnauthorized = useCallback((response: Response) => {
        if (response.status === 401 || response.status === 403) {
            signedOut.current = true;
            signOut({ callbackUrl: '/manage' });
            return true;
        }
        return false;
    }, []);

    const refreshStatus = useCallback(async () => {
        if (inFlight.current || signedOut.current) return;
        inFlight.current = true;
        try {
            const response = await fetch('/api/status', { cache: 'no-store' });
            if (handleUnauthorized(response)) return;
            if (!response.ok) {
                setStatus("error");
                return;
            }
            const snapshot = (await response.json()) as ServerSnapshot;
            const { status: next, stillPending } = applyPendingAction(statusFromSnapshot(snapshot), pendingAction.current);
            if (!stillPending) pendingAction.current = null;
            setStatus(next);
            setPlayerCount(snapshot.players ?? 0);
        } catch (error) {
            console.error('Error fetching server status:', error);
            setStatus("error");
        } finally {
            inFlight.current = false;
        }
    }, [handleUnauthorized]);

    // Check once on load.
    useEffect(() => {
        refreshStatus();
    }, [refreshStatus]);

    // Poll only while transitioning: on load if the server was already starting/stopping, or after a Start/Stop click.
    const transitioning = status === "starting" || status === "stopping";

    // Manual one-off check; not needed (and disabled) while polling or while a check is already showing.
    const manualRefresh = () => {
        setStatus("pinging");
        refreshStatus();
    };
    useEffect(() => {
        if (!transitioning) return;
        const timer = setInterval(refreshStatus, POLL_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [transitioning, refreshStatus]);

    const changeServerState = async (kind: "start" | "stop") => {
        pendingAction.current = { kind, at: Date.now() };
        setStatus(kind === "start" ? "starting" : "stopping");
        try {
            const response = await fetch(kind === "start" ? '/api/start' : '/api/stop', { method: "POST" });
            if (handleUnauthorized(response)) return;
            if (!response.ok) {
                pendingAction.current = null;
                setStatus("error");
            }
        } catch (error) {
            console.error(`Error trying to ${kind} server:`, error);
            pendingAction.current = null;
            setStatus("error");
        }
    };

    return (
        <main className="w-full px-4 sm:w-2/3 mx-auto mt-12 sm:mt-24 pb-12">
            <h1 className="text-white text-2xl sm:text-3xl text-center">Manage Multiplayer Server</h1>
            <div className="mt-6 sm:mt-8 mb-8 sm:mb-16 border-white border-4 bg-black w-full lg:w-3/4 mx-auto">
                <MinecraftServerListItem name="The Minecraft Server" address="minecraft.connellboyce.com" status={status} playerCount={playerCount} />
            </div>

            <div className="grid grid-cols-3 gap-4">
                <ScriptableMinecraftButton text="Start" onClick={() => changeServerState("start")} disabled={status !== "offline"} />
                <ScriptableMinecraftButton text="Stop" onClick={() => changeServerState("stop")} disabled={status !== "online"} />
                <ScriptableMinecraftButton text="Refresh" onClick={manualRefresh} disabled={transitioning || status === "pinging"} />
            </div>
            <div className="grid grid-cols-1 mt-4">
                <MinecraftButton text="Back" href="/" />
            </div>
        </main>
    );
}
