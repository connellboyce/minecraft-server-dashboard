import "server-only";

// Microsoft access token -> Xbox Live -> XSTS -> Minecraft services -> Minecraft profile.
// See https://minecraft.wiki/w/Microsoft_authentication

export type MinecraftProfile = {
    mcUuid: string;
    mcUsername: string;
    mcSkinUrl?: string;
    mcAccessToken: string;
};

export class MinecraftAuthError extends Error {
    constructor(step: string, status: number, detail: string) {
        super(`${step} failed (${status}): ${detail}`);
        this.name = "MinecraftAuthError";
    }
}

async function call<T>(step: string, url: string, init: RequestInit): Promise<T> {
    const res = await fetch(url, {
        ...init,
        headers: { Accept: "application/json", ...init.headers },
        cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) {
        throw new MinecraftAuthError(step, res.status, text || res.statusText);
    }
    try {
        return JSON.parse(text) as T;
    } catch {
        throw new MinecraftAuthError(step, res.status, `non-JSON response: ${text.slice(0, 200)}`);
    }
}

const postJson = (body: unknown): RequestInit => ({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

type XboxTokenResponse = {
    Token: string;
    DisplayClaims: { xui: { uhs: string }[] };
};

async function xboxUserAuthenticate(msAccessToken: string): Promise<string> {
    const body = await call<XboxTokenResponse>(
        "Xbox Live user authenticate",
        "https://user.auth.xboxlive.com/user/authenticate",
        postJson({
            Properties: {
                AuthMethod: "RPS",
                SiteName: "user.auth.xboxlive.com",
                RpsTicket: `d=${msAccessToken}`,
            },
            RelyingParty: "http://auth.xboxlive.com",
            TokenType: "JWT",
        }),
    );
    return body.Token;
}

async function xstsAuthorize(xblToken: string): Promise<{ token: string; uhs: string }> {
    const body = await call<XboxTokenResponse>(
        "XSTS authorize",
        "https://xsts.auth.xboxlive.com/xsts/authorize",
        postJson({
            Properties: {
                SandboxId: "RETAIL",
                UserTokens: [xblToken],
            },
            RelyingParty: "rp://api.minecraftservices.com/",
            TokenType: "JWT",
        }),
    );
    const uhs = body.DisplayClaims?.xui?.[0]?.uhs;
    if (!uhs) {
        throw new MinecraftAuthError("XSTS authorize", 200, "response missing DisplayClaims.xui[0].uhs");
    }
    return { token: body.Token, uhs };
}

async function minecraftLoginWithXbox(uhs: string, xstsToken: string): Promise<string> {
    const body = await call<{ access_token: string }>(
        "Minecraft login_with_xbox",
        "https://api.minecraftservices.com/authentication/login_with_xbox",
        postJson({ identityToken: `XBL3.0 x=${uhs};${xstsToken}` }),
    );
    return body.access_token;
}

async function minecraftProfile(mcAccessToken: string): Promise<MinecraftProfile> {
    const body = await call<{ id: string; name: string; skins?: { url?: string }[] }>(
        "Minecraft profile",
        "https://api.minecraftservices.com/minecraft/profile",
        { method: "GET", headers: { Authorization: `Bearer ${mcAccessToken}` } },
    );
    return { mcUuid: body.id, mcUsername: body.name, mcSkinUrl: body.skins?.[0]?.url, mcAccessToken };
}

export async function getMinecraftProfile(msAccessToken: string): Promise<MinecraftProfile> {
    const xblToken = await xboxUserAuthenticate(msAccessToken);
    const xsts = await xstsAuthorize(xblToken);
    const mcAccessToken = await minecraftLoginWithXbox(xsts.uhs, xsts.token);
    return minecraftProfile(mcAccessToken);
}
