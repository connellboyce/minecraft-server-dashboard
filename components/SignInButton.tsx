'use client';

import { signIn } from "next-auth/react";

function SignInButton({ callbackUrl }: { callbackUrl?: string }) {
    return (
        <a className="bg-stone-500 hover:bg-indigo-300 w-full text-center text-white p-4 text-lg sm:text-2xl text-balance cursor-pointer text-shadow-lg text-shadow-neutral-700"
           onClick={() => signIn("connellboyce", { callbackUrl: callbackUrl ?? "/" })}>
            Sign in with connell<span style={{ color: "#f9004d" }}>boyce</span>.com
        </a>
    );
}

export default SignInButton;
