import Image from "next/image";

export type ServerDisplayStatus = "pinging" | "starting" | "stopping" | "online" | "offline" | "error";

const STATUS_TEXT: Record<ServerDisplayStatus, string> = {
    pinging: "Pinging...",
    starting: "Starting...",
    stopping: "Stopping...",
    online: "", // shows the address instead
    offline: "The server is currently offline",
    error: "Something went wrong",
};

const STATUS_CLASS: Record<ServerDisplayStatus, string> = {
    pinging: "text-neutral-500",
    starting: "text-neutral-400",
    stopping: "text-neutral-400",
    online: "text-neutral-400 hidden sm:block", // address: hidden on phones
    offline: "text-red-600",
    error: "text-red-600",
};

// One row of a Minecraft-style multiplayer server list: icon, name + status, and ping icon + player count.
function MinecraftServerListItem({name, address, status, playerCount} : {name: string, address: string, status: ServerDisplayStatus, playerCount: number}) {
    const busy = status === "pinging" || status === "starting" || status === "stopping";
    return (
        <div className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4">
            <Image className="shrink-0 w-12 h-12 sm:w-16 sm:h-16" src="/creeper.jpg" alt="Server logo" width={64} height={64} />
            <div className="flex-1 min-w-0">
                <h3 className="text-white text-lg sm:text-2xl">{name}</h3>
                <h3 className={STATUS_CLASS[status] + " text-base sm:text-2xl break-words"}>
                    {status === "online" ? address : STATUS_TEXT[status]}
                </h3>
            </div>
            <div className="shrink-0 flex flex-col items-end gap-1">
                {busy ? (
                    // Animated, so skip the optimizer (it would only pass the GIF through anyway).
                    <Image className="w-6 h-auto sm:w-8" src="/pinging.gif" alt={STATUS_TEXT[status]} width={32} height={26} unoptimized />
                ) : (
                    <Image className="w-6 h-auto sm:w-8" src={status === "online" ? "/on.png" : "/off.png"} alt="Server status icon" width={32} height={22} />
                )}
                {/* Only meaningful when online; kept in the layout otherwise so nothing shifts. */}
                <p className={(status === "online" ? "" : "invisible ") + "text-white text-sm sm:text-base"}>{playerCount}/20</p>
            </div>
        </div>
    );
}

export default MinecraftServerListItem;
