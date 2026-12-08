import MinecraftButton from "@/components/MinecraftButton";
import MinecraftTextbox from "@/components/MinecraftTextbox";

export default function Info() {
    return (
        <main className="w-full px-4 sm:w-2/3 lg:w-1/2 mx-auto mt-12 sm:mt-24 pb-12">
            <h1 className="text-white text-2xl sm:text-3xl text-center">Server Info</h1>
            <MinecraftTextbox label="Server Address" text="minecraft.connellboyce.com" />
            <div className="grid grid-cols-1 pt-4">
                <MinecraftButton text="Back" href="/" />
            </div>


        </main>
    );
}