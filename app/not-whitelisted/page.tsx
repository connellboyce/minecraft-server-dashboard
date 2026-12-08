import SignOutButton from "@/components/SignOutButton";
import StatusPage from "@/components/StatusPage";

export default function NotWhitelisted() {
    return (
        <StatusPage
            title="Access Denied"
            message="You are not white-listed for the server!"
            hint="If you were just added, sign out and sign back in."
        >
            <SignOutButton text="Sign Out" />
        </StatusPage>
    );
}
