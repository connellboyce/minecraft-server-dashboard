import Image from "next/image";
import MinecraftButton from "@/components/MinecraftButton";
import StatusPage from "@/components/StatusPage";
import cbLogo from "@/public/cb_logo.png";
import microsoftLogo from "@/public/microsoft_logo.png";

// Shown after sign-in when the state manager has no Minecraft profile linked to this user.
export default function LinkProfile() {
    return (
        <StatusPage
            title="Link Minecraft Profile"
            message="To manage the server, we'll need to associate you with your Minecraft profile."
            media={
                <div className="flex items-center gap-4 sm:gap-6">
                    <Image src={cbLogo} alt="connellboyce.com" className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover" />
                    <svg viewBox="0 0 48 24" className="w-10 h-5 sm:w-12 sm:h-6 shrink-0 text-white drop-shadow" fill="none" stroke="currentColor"
                         strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 7h40M36 1l8 6-8 6" />
                        <path d="M44 17H4M12 11l-8 6 8 6" />
                    </svg>
                    <Image src={microsoftLogo} alt="Microsoft" className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover" />
                </div>
            }
        >
            <MinecraftButton text="Link Now" href="/api/entra/authorize?purpose=link" />
        </StatusPage>
    );
}
