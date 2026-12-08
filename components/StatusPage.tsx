import { ReactNode } from "react";

// Vertically centered message page (not whitelisted, link prompt, errors, ...).
function StatusPage({ title, message, hint, media, children }: {
    title: string;
    message?: ReactNode;
    hint?: ReactNode;
    media?: ReactNode; // images shown between the text and the buttons
    children?: ReactNode; // buttons
}) {
    return (
        <main className="w-full px-4 sm:w-2/3 lg:w-1/3 mx-auto min-h-dvh flex flex-col justify-center text-center">
            <h1 className="text-white text-2xl sm:text-3xl text-shadow-lg text-shadow-neutral-700">{title}</h1>
            {message && <p className="text-white text-xl sm:text-2xl mt-8">{message}</p>}
            {hint && <p className="text-neutral-400 text-lg sm:text-xl mt-4">{hint}</p>}
            {media && <div className="flex justify-center items-center pt-8">{media}</div>}
            {children && <div className="grid grid-cols-1 gap-4 pt-8">{children}</div>}
        </main>
    );
}

export default StatusPage;
