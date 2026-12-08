'use client';

import { useEffect, useState } from "react";

// Formats an ISO timestamp in the viewer's own locale and timezone (the server's timezone may differ).
function LocalDateTime({ iso, fallback = "Unknown" }: { iso: string | undefined; fallback?: string }) {
    const [text, setText] = useState<string>();

    useEffect(() => {
        const date = iso ? new Date(iso) : undefined;
        setText(date && !isNaN(date.getTime())
            ? date.toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })
            : fallback);
    }, [iso, fallback]);

    return <>{text ?? " "}</>;
}

export default LocalDateTime;
