import DashboardLogo from "@/components/DashboardLogo";
import SignInButton from "@/components/SignInButton";
import SplashText from "@/components/SplashText";

export const dynamic = "force-dynamic";

// Messages for the error codes NextAuth appends as ?error=...
const ERROR_MESSAGES: Record<string, string> = {
    OAuthSignin: "Couldn't start sign in. Try again.",
    OAuthCallback: "Sign in didn't complete. Try again.",
    Callback: "Sign in didn't complete. Try again.",
    AccessDenied: "Access denied.",
    SessionRequired: "Please sign in to continue.",
};

export default async function SignIn({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | undefined>>;
}) {
    const { callbackUrl, error } = await searchParams;
    const errorMessage = error ? ERROR_MESSAGES[error] ?? "Sign in failed. Try again." : undefined;

    return (
        <main className="w-full px-4 sm:w-2/3 mx-auto min-h-dvh flex flex-col pt-12 sm:pt-24">
            {/* Logo stays at the top; the button is vertically centered in the space below it. */}
            <div className="flow-root">
                <DashboardLogo />
                <SplashText />
            </div>
            <div className="flex-1 grid grid-cols-1 place-items-center content-center gap-12 py-12">
                {errorMessage && (
                    <div className="bg-black w-full text-center text-red-500 p-4 text-2xl border-4 border-white">
                        {errorMessage}
                    </div>
                )}
                <SignInButton callbackUrl={callbackUrl} />
            </div>
        </main>
    );
}
