'use client';

import { signOut } from "next-auth/react";
import ScriptableMinecraftButton from "@/components/ScriptableMinecraftButton";

function SignOutButton({ text = "Sign Out", callbackUrl = "/" }: { text?: string; callbackUrl?: string }) {
    return <ScriptableMinecraftButton text={text} onClick={() => signOut({ callbackUrl })} disabled={false} />;
}

export default SignOutButton;
