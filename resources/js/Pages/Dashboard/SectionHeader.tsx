interface SectionHeaderProps {
    title: string;
    subtext: string;
    button_text: string;
    sub_title?: string;
}


export const SectionHeader = ({ title, subtext, button_text, sub_title }: SectionHeaderProps) => {
    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 p-2 bg-zinc-100 border border-zinc-300 relative z-10 font-mono clip-corner">
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-xl font-bold text-zinc-900 uppercase tracking-wide border-l-4 border-l-black pl-3 pr-2 py-0.5">
                        {title}
                    </h2>
                    {sub_title && <span className="text-[10px] text-zinc-500 font-bold tracking-widest ml-1 bg-zinc-200/60 px-1 py-0.5 rounded-xs">
                        [{sub_title}]
                    </span>}
                </div>
                <p className="text-zinc-500 text-xs uppercase tracking-wider pl-1">
                        // {subtext}
                </p>
            </div>
            <button className="px-4 py-1.5 bg-zinc-950 border border-zinc-900 text-zinc-100 text-xs font-bold uppercase tracking-widest hover:bg-zinc-200 hover:text-zinc-950 hover:border-zinc-300 transition-all duration-150 clip-corner shadow-xs shrink-0 cursor-pointer">
                [ {button_text} ]
            </button>
        </div>
    );
}