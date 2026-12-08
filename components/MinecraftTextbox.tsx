function MinecraftTextbox({label, text} : {label: string, text: string}) {
    return (
        <div className="py-4">
            <p className="text-xl sm:text-2xl text-neutral-400">{label}</p>
            <div className="bg-black w-full text-left text-white p-3 sm:p-4 text-lg sm:text-2xl cursor-copy border-4 border-white break-words">
                {text}
            </div>
        </div>
    );
}

export default MinecraftTextbox;