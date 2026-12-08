function TokenBox({ label, value }: { label: string; value: string | undefined }) {
    return (
        <div className="py-4">
            <p className="text-2xl text-neutral-400">{label}</p>
            <pre className="bg-black w-full text-white p-4 text-sm border-4 border-white whitespace-pre-wrap break-all select-all">
                {value ?? "(not returned)"}
            </pre>
        </div>
    );
}

export default TokenBox;
