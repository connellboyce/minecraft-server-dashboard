import { createHash, randomBytes } from "crypto";

// Microsoft identity platform (Entra) helpers for the Minecraft account linking flow.
// Independent of the connellboyce.com NextAuth login.

// Minecraft/Xbox Live sign-in only works with personal Microsoft accounts, hence "consumers".
export const ENTRA_TENANT = process.env.AZURE_TENANT ?? "consumers";
export const ENTRA_SCOPE = process.env.AZURE_SCOPE ?? "XboxLive.signin openid offline_access";
export const ENTRA_PKCE_COOKIE = "entra_pkce";

// "link" = real account linking flow; "test" = the /entra-test debugging page.
export type EntraFlowPurpose = "link" | "test";
export type EntraPkceCookie = { state: string; verifier: string; purpose?: EntraFlowPurpose };

const authorityBase = () => `https://login.microsoftonline.com/${ENTRA_TENANT}/oauth2/v2.0`;
export const entraAuthorizeUrl = () => `${authorityBase()}/authorize`;
export const entraTokenUrl = () => `${authorityBase()}/token`;

export function entraRedirectUri(): string {
    const base = process.env.NEXTAUTH_URL;
    const path = process.env.AZURE_REDIRECT_PATH;
    if (!base || !path) {
        throw new Error("NEXTAUTH_URL and AZURE_REDIRECT_PATH must be set");
    }
    return new URL(path, base).toString();
}

export function generatePkce() {
    const verifier = randomBytes(32).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const state = randomBytes(16).toString("base64url");
    return { verifier, challenge, state };
}

export type EntraTokenResponse = {
    token_type?: string;
    scope?: string;
    expires_in?: number;
    access_token?: string;
    refresh_token?: string;
    id_token?: string;
    error?: string;
    error_description?: string;
};

export async function exchangeCode(code: string, verifier: string): Promise<{ status: number; body: EntraTokenResponse }> {
    const res = await fetch(entraTokenUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            client_id: process.env.AZURE_CLIENT_ID ?? "",
            client_secret: process.env.AZURE_CLIENT_SECRET ?? "",
            grant_type: "authorization_code",
            code,
            redirect_uri: entraRedirectUri(),
            code_verifier: verifier,
            scope: ENTRA_SCOPE,
        }),
        cache: "no-store",
    });
    return { status: res.status, body: (await res.json()) as EntraTokenResponse };
}
