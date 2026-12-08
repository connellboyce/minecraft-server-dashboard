import Image from "next/image";
import { getServerSession } from "next-auth";
import SignOutButton from "@/components/SignOutButton";
import StatusPage from "@/components/StatusPage";
import { authOptions } from "@/lib/auth";
import { fetchProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

// Interstitial after a successful link (see app/azure/callback/page.tsx).
export default async function ProfileLinked() {
    // Look up the just-linked profile for the skin; the page still works without it.
    const session = await getServerSession(authOptions);
    const cbAccessToken = (session as { accessToken?: string } | null)?.accessToken;
    const mcUsername = cbAccessToken ? (await fetchProfile(cbAccessToken)).profile?.mcUsername : undefined;

    return (
        <StatusPage
            title="Your Minecraft Profile Has Been Linked!"
            message="You'll need your Minecraft profile to be white-listed before you can continue. Please work with a server administrator to proceed."
            media={mcUsername && (
                <div className="flex flex-col items-center gap-2">
                    {/* In-game style name tag above the player. */}
                    <span className="bg-white/20 text-white text-xl leading-tight px-1 text-shadow-lg text-shadow-neutral-700 max-w-full break-all">
                        {mcUsername}
                    </span>
                    {/* GIFs gain nothing from Next's optimizer; unoptimized also avoids allowlisting mineskin.eu. */}
                    <Image
                        src={`https://mineskin.eu/spin/body/${encodeURIComponent(mcUsername)}/128.gif`}
                        alt={`${mcUsername}'s Minecraft skin`}
                        width={128}
                        height={128}
                        className="h-auto"
                        unoptimized
                    />
                </div>
            )}
        >
            <SignOutButton text="Log Out" />
        </StatusPage>
    );
}
