import MinecraftButton from "@/components/MinecraftButton";
import DashboardLogo from "@/components/DashboardLogo";
import SplashText from "@/components/SplashText";

export default function Home() {
  return (
      <main className="w-full px-4 sm:w-2/3 mx-auto pt-12 sm:pt-24 pb-12">
          <div className="flow-root">
              <DashboardLogo />
              <SplashText />
          </div>
          <div className="grid grid-cols-1 place-items-center gap-4 sm:gap-12 mt-12 sm:mt-36">
              <MinecraftButton text="Get Server Info" href="/info"/>
              <MinecraftButton text="Manage Server" href="/manage"/>
              <MinecraftButton text="Manage Linked Minecraft Profile" href="/manage-profile"/>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-12 mt-6 sm:mt-16 w-full">
                  <MinecraftButton text="GitHub" href="https://github.com/connellboyce/minecraft-server-dashboard"/>
                  <MinecraftButton text="connellboyce.com" href="https://www.connellboyce.com"/>
              </div>
          </div>
      </main>
  );
}
