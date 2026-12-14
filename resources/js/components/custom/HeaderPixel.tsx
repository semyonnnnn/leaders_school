import { PropsWithChildren, ReactNode } from 'react';

interface HeaderPixelProps extends PropsWithChildren {
    title: string;
    count: number;
    countLabel: string;
    description?: string;
    accentColor?: string;
    leftExtra?: ReactNode;
    badgePosition?: 'inline' | 'right';
}

export const HeaderPixel = ({
    title,
    count,
    countLabel,
    description,
    accentColor = 'bg-amber-500',
    leftExtra,
    badgePosition = 'inline',
    children,
}: HeaderPixelProps) => {
    const countBadge = (
        <span className="clip-corner border border-zinc-400 bg-zinc-200 px-2 py-0.5 text-xs font-black tracking-wider text-nowrap text-zinc-700 md:text-sm">
            [{count} {countLabel}]
        </span>
    );

    const hasRightSection = Boolean(children) || badgePosition === 'right';

    return (
        <div className="clip-corner relative z-10 flex flex-col items-stretch justify-between gap-2.5 border-2 border-zinc-300 bg-zinc-100 px-3 py-1.5 shadow-xs xl:flex-row xl:items-center xl:gap-5">
            <div
                className={`flex min-w-0 flex-1 flex-wrap items-center gap-3 ${hasRightSection
                        ? 'border-b-2 border-gray-400 pb-2 xl:border-r-2 xl:border-b-0 xl:pr-5 xl:pb-0'
                        : ''
                    }`}
            >
                <div className="relative border-l-8 border-zinc-950 py-0.5 pl-4">
                    <div
                        className={`absolute top-0 left-0 -ml-2 h-2 w-3 ${accentColor}`}
                    />
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-xl font-black leading-tight tracking-wide text-zinc-900 uppercase md:text-2xl">
                            {title}
                        </h1>
                        {badgePosition === 'inline' && countBadge}
                    </div>
                    {description && (
                        <p className="mt-0.5 text-[11px] font-bold leading-snug tracking-wider text-zinc-600 uppercase md:text-xs">
                            // {description}
                        </p>
                    )}
                </div>

                {leftExtra}
            </div>

            {hasRightSection && (
                <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-start xl:w-auto xl:flex-nowrap">
                    {badgePosition === 'right' && countBadge}
                    {children}
                </div>
            )}
        </div>
    );
};
