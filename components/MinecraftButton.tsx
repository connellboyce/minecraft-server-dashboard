function MinecraftButton({text, href} : {text: string, href: string | undefined}) {
    return (
        <a className="block bg-stone-500 hover:bg-indigo-300 w-full text-center text-white p-3 sm:p-4 text-lg sm:text-2xl text-balance cursor-pointer text-shadow-lg text-shadow-neutral-700" href={href}>
            {text}
        </a>
    );
}

export default MinecraftButton;