import { useState, useRef, useEffect } from "react";
import { Material } from "@/Pages/Test/types";

export function MaterialPicker({
    materials,
    selectedIds,
    onChange,
    errors
}: {
    errors: string | undefined;
    materials: Material[];
    selectedIds: number[];
    onChange: (ids: number[]) => void;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');

    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setQuery('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selected = selectedIds
        .map((id) => materials.find((m) => m.id === id))
        .filter((m): m is Material => m !== undefined);

    const available = materials.filter(
        (m) =>
            !selectedIds.includes(m.id) &&
            m.title.toLowerCase().includes(query.trim().toLowerCase()),
    );

    const handlePick = (id: number) => {
        onChange([...selectedIds, id]);
        setQuery('');
        setIsOpen(false);
    };

    const handleRemove = (id: number) => {
        onChange(selectedIds.filter((selectedId) => selectedId !== id));
    };

    return (
        <div className="mb-6 lg:mb-0">
            <label className="mb-1 block text-[10px] font-black text-zinc-600 uppercase">
                Материалы Теста
            </label>
            <div className="relative" ref={wrapperRef}>
                {selected.length > 0 && (
                    <ul className="mb-2 flex flex-wrap gap-2">
                        {selected.map((m) => (
                            <li
                                key={m.id}
                                className="clip-corner flex items-center gap-2 border-2 border-amber-600 bg-amber-500/10 py-1 pr-1 pl-2.5 text-xs font-black tracking-wider text-zinc-900 uppercase"
                            >
                                <span>{m.title}</span>
                                <button
                                    type="button"
                                    onClick={() => handleRemove(m.id)}
                                    aria-label={`Убрать материал ${m.title}`}
                                    className="flex h-5 w-5 cursor-pointer items-center justify-center text-sm leading-none font-black text-zinc-600 transition-colors hover:bg-red-600 hover:text-white"
                                >
                                    ×
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onClick={() => setIsOpen(true)}
                    placeholder="ПОИСК МАТЕРИАЛА..."
                    className="w-full bg-zinc-100/90 text-zinc-950 placeholder-zinc-500 text-xs px-3 py-2.5 font-bold border-2 border-zinc-400 outline-hidden focus:border-amber-600 uppercase tracking-wider clip-corner"
                />

                {isOpen && (
                    <div className="absolute right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto border-2 border-zinc-400 bg-zinc-100 shadow-md">
                        {available.length > 0 ? (
                            available.map((m) => (
                                <div
                                    key={m.id}
                                    onClick={() => handlePick(m.id)}
                                    className="cursor-pointer border-b border-zinc-300 px-3 py-2 text-xs font-bold tracking-wider text-zinc-950 uppercase transition-colors last:border-b-0 hover:bg-amber-500"
                                >
                                    {m.title}
                                </div>
                            ))
                        ) : (
                            <div className="px-3 py-3 text-center text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                                {materials.length === 0
                                    ? 'Материалов нет'
                                    : selectedIds.length === materials.length
                                        ? 'Все материалы выбраны'
                                        : 'Ничего не найдено'}
                            </div>
                        )}
                    </div>
                )}
            </div>
            {errors && <p className="mt-1 text-[10px] font-bold text-red-700 uppercase">[ ОШИБКА ]: {errors}</p>}
        </div>
    );
}