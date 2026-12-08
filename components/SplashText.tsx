// Minecraft-style splash over the bottom-right corner of the logo. Two lines on phones, one from `sm` up.
function SplashText() {
    return (
        <p className="text-yellow-300 animate-splash -rotate-12 text-base sm:text-2xl leading-tight text-center whitespace-nowrap float-right -translate-y-4 sm:-translate-y-12">
            Check out<br className="sm:hidden" /> connellboyce.com!
        </p>
    );
}

export default SplashText;
