function MinecraftButton({text, onClick, disabled} : {text: string, onClick: ()=>void, disabled: boolean}) {
    if (disabled) {
        return (
            <div className="bg-stone-700 w-full text-center text-neutral-500 p-3 sm:p-4 text-lg sm:text-2xl text-balance cursor-not-allowed text-shadow-lg text-shadow-neutral-700">
                {text}
            </div>
        );
    } else {
        return (
            <a className="bg-stone-500 hover:bg-indigo-300 w-full text-center text-white p-3 sm:p-4 text-lg sm:text-2xl text-balance cursor-pointer text-shadow-lg text-shadow-neutral-700"
               onClick={onClick}>
                {text}
            </a>
        );
    }
}

export default MinecraftButton;