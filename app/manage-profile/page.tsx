import Image from "next/image";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ReactNode } from "react";
import LocalDateTime from "@/components/LocalDateTime";
import MinecraftButton from "@/components/MinecraftButton";
import { authOptions } from "@/lib/auth";
import { fetchProfile } from "@/lib/profile";

export const dynamic = "force-dynamic";

function Property({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="py-2">
            <p className="text-xl sm:text-2xl text-neutral-400">{label}</p>
            <div className="bg-black w-full text-left text-white p-4 text-xl sm:text-2xl border-4 border-white break-words">
                {children}
            </div>
        </div>
    );
}

export default async function ManageProfile() {
    const session = await getServerSession(authOptions);
    const cbAccessToken = (session as { accessToken?: string } | null)?.accessToken;
    if (!cbAccessToken) return redirect("/something-went-wrong");

    const result = await fetchProfile(cbAccessToken);
    if (!result.profile) {
        return redirect(result.status === "unlinked" ? "/link-profile" : "/something-went-wrong");
    }
    const { mcUsername, linkedAt } = result.profile;

    return (
        <main className="w-full px-4 sm:w-2/3 mx-auto mt-12 sm:mt-24 mb-12">
            <h1 className="text-white text-2xl sm:text-3xl text-center text-shadow-lg text-shadow-neutral-700">
                Manage Linked Minecraft Profile
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 mt-8 md:mt-12 items-start">
                <div className="border-4 border-white bg-black/80 flex justify-center p-4 sm:p-6">
                    {mcUsername ? (
                        // GIFs gain nothing from Next's optimizer; unoptimized also avoids allowlisting mineskin.eu.
                        <Image
                            src={`https://mineskin.eu/spin/body/${encodeURIComponent(mcUsername)}/256.gif`}
                            alt={`${mcUsername}'s Minecraft skin`}
                            width={256}
                            height={256}
                            className="w-32 sm:w-40 lg:w-48 h-auto"
                            unoptimized
                        />
                    ) : (
                        <p className="text-neutral-400 text-2xl py-24">No skin available</p>
                    )}
                </div>

                <div>
                    <Property label="Username">{mcUsername ?? "Unknown"}</Property>
                    <Property label="Linked At"><LocalDateTime iso={linkedAt} /></Property>
                </div>
            </div>

            <div className="grid grid-cols-1 place-items-center gap-6 mt-12">
                <MinecraftButton text="Back" href="/" />
                {/* TODO: wire up once the state manager supports unlinking. */}
                <button type="button" className="text-red-500 hover:text-red-400 text-2xl cursor-pointer text-shadow-lg text-shadow-neutral-700">
                    Unlink Profile
                </button>
            </div>
        </main>
    );
}
