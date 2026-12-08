import MinecraftButton from "@/components/MinecraftButton";
import SignOutButton from "@/components/SignOutButton";
import StatusPage from "@/components/StatusPage";

// Generic error page: failed linking, or a profile lookup at sign-in that failed.
export default function SomethingWentWrong() {
    return (
        <StatusPage
            title="Something Went Wrong"
            message="We couldn't complete your request."
            hint="Please try again. If it keeps happening, contact a server administrator."
        >
            <MinecraftButton text="Try Again" href="/" />
            <SignOutButton text="Log Out" />
        </StatusPage>
    );
}
