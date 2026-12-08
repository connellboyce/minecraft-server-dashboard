import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ENTRA_PKCE_COOKIE, EntraPkceCookie, exchangeCode } from "@/lib/entra";
import { getMinecraftProfile, MinecraftProfile } from "@/lib/minecraft";
import { linkProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

const LINKED_PAGE = "/profile-linked";
const ERROR_PAGE = "/something-went-wrong";

// Entra redirect target. This file's location must match AZURE_REDIRECT_PATH (/azure/callback).
// Exchanges the Microsoft code, walks the Xbox/Minecraft chain, links the profile on the state
// manager, then redirects. Nothing is rendered and no tokens are shown.
export default async function AzureCallback({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | undefined>>;
}) {
    const params = await searchParams;
    const pkce = readPkceCookie((await cookies()).get(ENTRA_PKCE_COOKIE)?.value);
    const result = await resolveMinecraftProfile(params, pkce);

    // redirect() throws, so it must stay outside any try/catch.
    redirect((await completeLink(result)) ? LINKED_PAGE : ERROR_PAGE);
}

type ProfileResult = { profile: MinecraftProfile; error?: undefined } | { profile?: undefined; error: string };

function readPkceCookie(raw: string | undefined): EntraPkceCookie | undefined {
    if (!raw) return undefined;
    try {
        return JSON.parse(raw) as EntraPkceCookie;
    } catch {
        return undefined;
    }
}

async function resolveMinecraftProfile(
    params: Record<string, string | undefined>,
    pkce: EntraPkceCookie | undefined,
): Promise<ProfileResult> {
    if (params.error) return { error: `${params.error}: ${params.error_description ?? ""}` };
    if (!params.code) return { error: "No authorization code in the callback." };
    if (!pkce) return { error: "PKCE cookie missing or expired. Start the flow again." };
    if (pkce.state !== params.state) return { error: "State mismatch. Start the flow again." };

    try {
        const { status, body } = await exchangeCode(params.code, pkce.verifier);
        if (body.error || !body.access_token) {
            return { error: `Token exchange failed (${status}) ${body.error ?? "no access_token"}: ${body.error_description ?? ""}` };
        }
        return { profile: await getMinecraftProfile(body.access_token) };
    } catch (e) {
        return { error: (e as Error).message };
    }
}

async function completeLink(result: ProfileResult): Promise<boolean> {
    if (result.error !== undefined) {
        console.error("Minecraft profile link failed before linking:", result.error);
        return false;
    }
    try {
        const session = await getServerSession(authOptions);
        const cbAccessToken = (session as { accessToken?: string } | null)?.accessToken;
        if (!cbAccessToken) {
            console.error("Minecraft profile link failed: no CB access token in session");
            return false;
        }
        const response = await linkProfile(cbAccessToken, result.profile.mcAccessToken);
        if (!response.ok) {
            console.error("Minecraft profile link failed at state manager:", response.status, response.body);
            return false;
        }
        return true;
    } catch (e) {
        console.error("Minecraft profile link failed:", e);
        return false;
    }
}
