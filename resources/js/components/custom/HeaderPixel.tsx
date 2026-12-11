import { PropsWithChildren, ReactNode } from 'react';

interface HeaderPixelProps extends PropsWithChildren {
    title: string;
    count: number;
    countLabel: string;
    description?: string;
    accentColor?: string;
    leftExtra?: ReactNode;
}

export const HeaderPixel = ({
    title,
    count,
    countLabel,
    description,
    accentColor = 'bg-amber-500',
    leftExtra,
    children,
}: HeaderPixelProps) => {
    return (
        <div className="clip-corner relative z-10 flex flex-col items-start justify-between gap-6 border-2 border-zinc-300 bg-zinc-100 p-5 shadow-xs lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-6">
                <div className="relative border-l-8 border-zinc-950 py-1 pl-5">
                    <div
                        className={`absolute top-0 left-0 -ml-2 h-2 w-3 ${accentColor}`}
                    />
                    <div className="mb-2 flex items-center gap-3">
                        <h1 className="text-2xl font-black tracking-wide text-zinc-900 uppercase md:text-3xl">
                            {title}
                        </h1>
                        <span className="clip-corner border-2 border-zinc-400 bg-zinc-200 px-2 py-1 text-lg font-black tracking-wider text-nowrap text-zinc-700">
                            [{count} {countLabel}]
                        </span>
                    </div>
                    {description && (
                        <p className="text-xs font-bold tracking-wider text-zinc-600 uppercase md:text-sm">
                            // {description}
                        </p>
                    )}
                </div>

                {leftExtra}
            </div>

            {children && (
                <div className="mt-4 flex w-full flex-wrap items-center gap-2 lg:mt-0 lg:w-auto">
                    {children}
                </div>
            )}
        </div>
    );
};
