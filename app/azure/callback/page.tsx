import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import MinecraftButton from "@/components/MinecraftButton";
import TokenBox from "@/components/TokenBox";
import ProfileTestPanel from "@/components/ProfileTestPanel";
import { authOptions } from "@/lib/auth";
import { ENTRA_PKCE_COOKIE, EntraPkceCookie, exchangeCode } from "@/lib/entra";
import { getMinecraftProfile, MinecraftProfile } from "@/lib/minecraft";
import { linkProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

const LINKED_PAGE = "/profile-linked";
const ERROR_PAGE = "/something-went-wrong";

// Entra redirect target. This file's location must match AZURE_REDIRECT_PATH (/azure/callback).
// Exchanges the Microsoft code and walks the Xbox/Minecraft chain, then either:
//   purpose "link": links the profile on the state manager and redirects (no tokens shown)
//   purpose "test": renders the /entra-test debug view with tokens and test buttons
export default async function AzureCallback({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | undefined>>;
}) {
    const params = await searchParams;
    const pkce = readPkceCookie((await cookies()).get(ENTRA_PKCE_COOKIE)?.value);
    // Without the cookie we can't tell which flow this was; real users get the generic error page.
    const purpose = pkce?.purpose ?? "link";
    const result = await resolveMinecraftProfile(params, pkce);

    if (purpose === "link") {
        // redirect() throws, so it must stay outside any try/catch.
        redirect((await completeLink(result)) ? LINKED_PAGE : ERROR_PAGE);
    }

    return <TestView result={result} />;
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

// TEST ONLY: shows raw profile data and tokens.
function TestView({ result }: { result: ProfileResult }) {
    const { profile, error } = result;
    return (
        <main className="w-full px-4 sm:w-2/3 mx-auto mt-12 sm:mt-24">
            <h1 className="text-white text-3xl text-center">Minecraft Account</h1>
            {error !== undefined ? (
                <TokenBox label="Error" value={error} />
            ) : (
                <>
                    <TokenBox label="mcUuid" value={profile.mcUuid} />
                    <TokenBox label="mcUsername" value={profile.mcUsername} />
                    <TokenBox label="mcSkinUrl" value={profile.mcSkinUrl} />
                    <TokenBox label="Minecraft Access Token" value={profile.mcAccessToken} />
                </>
            )}
            <ProfileTestPanel mcAccessToken={profile?.mcAccessToken} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-12 py-4">
                <MinecraftButton text="Back" href="/" />
                <MinecraftButton text="Try Again" href="/entra-test" />
            </div>
        </main>
    );
}
