import MinecraftButton from "@/components/MinecraftButton";
import TokenBox from "@/components/TokenBox";
import { ENTRA_SCOPE, ENTRA_TENANT, entraRedirectUri } from "@/lib/entra";

export const dynamic = "force-dynamic";

// TEST ONLY: manually triggers the Entra (Microsoft account) PKCE flow.
export default function EntraTest() {
    let redirectUri: string;
    try {
        redirectUri = entraRedirectUri();
    } catch (e) {
        redirectUri = `ERROR: ${(e as Error).message}`;
    }

    return (
        <main className="w-full px-4 sm:w-2/3 mx-auto mt-12 sm:mt-24">
            <h1 className="text-white text-3xl text-center">Entra OAuth Test</h1>
            <p className="text-neutral-300 text-xl text-center mt-4">
                Sign in with a Microsoft account. Your Minecraft profile (UUID, username, skin) is shown on the callback page.
            </p>
            <TokenBox label="Tenant" value={ENTRA_TENANT} />
            <TokenBox label="Scope" value={ENTRA_SCOPE} />
            <TokenBox label="Redirect URI (must be registered in Entra as a Web platform URI)" value={redirectUri} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-12 pt-4">
                <MinecraftButton text="Back" href="/" />
                <MinecraftButton text="Sign in with Microsoft" href="/api/entra/authorize" />
            </div>
        </main>
    );
}
