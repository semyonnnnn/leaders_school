import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { HeaderPixel } from '@/components/custom/HeaderPixel';
import { Pagination } from '@/components/custom/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import DeleteTestConfirmationModal from '@/Pages/Test/Partials/DeleteTestConfirmationModal';
import { PaginatedTest } from '@/types';
import { TestCard } from './Partials/TestCard';

type TabType = 'available' | 'completed' | 'my';

export default function Index({
    available_tests,
    completed_tests,
    my_tests,
    current_user_id,
    active_tab,
}: {
    available_tests?: PaginatedTest;
    completed_tests?: PaginatedTest;
    my_tests?: PaginatedTest;
    current_user_id: number;
    active_tab: TabType;
}) {
    const [searchQuery, setSearchQuery] = useState<string>('');

    // MODAL STATE MANAGEMENT
    const [deleteModal, setDeleteModal] = useState<{
        isOpen: boolean;
        id: number | string | null;
        title: string;
        type: 'available' | 'completed' | null;
    }>({
        isOpen: false,
        id: null,
        title: '',
        type: null,
    });

    const REPLICATED_WATERMARK_TEXT = 'ТЕСТИРОВАНИЕ';
    const WATERMARK_LAYOUT_MAP = ['left-[2%]', 'left-[55%]'];

    const handleSearchChange = (val: string) => {
        setSearchQuery(val);
    };

    // TRIGGER MODAL FOR AVAILABLE / MY TESTS
    const openDeleteAvailableModal = (id: number, title: string) => {
        setDeleteModal({
            isOpen: true,
            id,
            title,
            type: 'available',
        });
    };

    // TRIGGER MODAL FOR COMPLETED TESTS
    const openDeleteCompletedModal = (id: string | number, title: string) => {
        setDeleteModal({
            isOpen: true,
            id,
            title,
            type: 'completed',
        });
    };

    // EXECUTE ACTUAL DELETION LOGIC
    const handleConfirmDelete = () => {
        if (!deleteModal.id) return;

        router.delete(route('tests.destroy', deleteModal.id));

        setDeleteModal({
            isOpen: false,
            id: null,
            title: '',
            type: null,
        });
    };

    const TAB_CONFIG = {
        available: {
            title: 'Доступные Тесты',
            count: available_tests?.total ?? 0,
            countLabel: 'доступно',
            description:
                'Активные назначенные протоколы для прохождения и проверки',
            accentColor: 'bg-amber-500',
            tests: available_tests,
            onlyProp: 'available_tests',
            emptyMessage: 'Записи не найдены по заданным критериям',
            onDelete: openDeleteAvailableModal,
        },
        completed: {
            title: 'Завершенные Тесты',
            count: completed_tests?.total ?? 0,
            countLabel: 'В АРХИВЕ',
            description:
                'История завершенных попыток и зафиксированные оценки',
            accentColor: 'bg-emerald-500',
            tests: completed_tests,
            onlyProp: 'completed_tests',
            emptyMessage: 'Записи не найдены по заданным критериям',
            onDelete: openDeleteCompletedModal,
        },
        my: {
            title: 'Мои Тесты',
            count: my_tests?.total ?? 0,
            countLabel: 'создано',
            description: 'Управление собственными созданными протоколами',
            accentColor: 'bg-blue-500',
            tests: my_tests,
            onlyProp: 'my_tests',
            emptyMessage: 'Вы еще не создали ни одного теста',
            onDelete: openDeleteAvailableModal,
        },
    } as const;

    const currentTab = TAB_CONFIG[active_tab];

    const handleTabChange = (tab: TabType) => {
        router.get(
            route('tests.index'),
            { tab },
            {
                only: [TAB_CONFIG[tab].onlyProp, 'active_tab'],
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title="Тесты" />
            {/* DELETE CONFIRMATION MODAL */}
            <DeleteTestConfirmationModal
                isOpen={deleteModal.isOpen}
                onClose={() =>
                    setDeleteModal({
                        isOpen: false,
                        id: null,
                        title: '',
                        type: null,
                    })
                }
                onConfirm={handleConfirmDelete}
                itemName={deleteModal.title}
            />

            <main className="relative flex min-h-screen flex-col gap-4 bg-linear-to-r from-zinc-200/70 via-zinc-200/40 to-zinc-300/30 px-4 py-1 font-mono select-none md:px-4 md:py-1">
                {/* ГЛОБАЛЬНАЯ ПАНЕЛЬ ПОИСКА И НАВИГАЦИЯ */}
                <div className="relative z-20 mt-1 flex flex-col justify-between gap-6 border-b-2 border-white bg-transparent pb-3 md:flex-row md:items-center">
                    <div className="flex items-center gap-2.5 text-xs font-bold tracking-widest text-zinc-500 uppercase">
                        <span className="h-2 w-2 bg-amber-500" />
                        <span>SYS // ПРОТОКОЛЫ</span>
                        <span className="text-zinc-400">/</span>
                        <span className="text-zinc-800">{active_tab.toUpperCase()}</span>
                    </div>


                    <div className="relative flex w-full flex-1 gap-4 md:w-2/3 lg:w-1/2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Введите наименование протокола для фильтрации..."
                            className="clip-corner w-full border-none bg-zinc-200/90 px-3 py-2 text-xs font-bold tracking-wider text-zinc-950 uppercase placeholder-zinc-600 outline-hidden focus:ring-0 md:text-sm"
                        />

                        {searchQuery && (
                            <button
                                onClick={() => handleSearchChange('')}
                                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer px-2 py-1 text-xs font-black text-zinc-600 hover:text-amber-600"
                            >
                                [ СБРОС ]
                            </button>
                        )}
                    </div>
                </div>

                {/* PERSISTENT WRAPPER FOR TABS & CONTROLS */}
                <div className="clip-corner relative z-10 flex flex-col gap-8 overflow-hidden rounded-xs border-2 border-zinc-400/90 bg-zinc-50 p-3 shadow-md md:p-8">
                    {/* grid background */}
                    <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-size-[16px_16px] opacity-[0.04]"></div>

                    {WATERMARK_LAYOUT_MAP.map((position, idx) => (
                        <div
                            key={idx}
                            className={`absolute top-36 ${position} pointer-events-none z-0 -rotate-3 transform text-9xl font-black tracking-widest text-zinc-950/2 uppercase`}
                        >
                            {REPLICATED_WATERMARK_TEXT}
                        </div>
                    ))}

                    <HeaderPixel
                        title={currentTab.title}
                        count={currentTab.count}
                        countLabel={currentTab.countLabel}
                        description={currentTab.description}
                        accentColor={currentTab.accentColor}
                    >
                        <Link
                            href={route('tests.create')}
                            className="group clip-corner relative h-fit cursor-pointer border-2 border-amber-500 bg-amber-500/10 px-3 py-1 text-sm font-black tracking-[0.15em] whitespace-nowrap text-black uppercase shadow-xs transition-all duration-200 hover:bg-amber-500 hover:text-zinc-950 sm:mr-4 xl:mr-6"
                        >
                            [ 00_СОЗДАТЬ_ТЕСТ ]
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                            <TestButton
                                title={'01_ДОСТУПНЫЕ'}
                                tab={'available'}
                                active_tab={active_tab}
                                handleTabChange={handleTabChange}
                            />
                            <TestButton
                                title={'02_ЗАВЕРШЕННЫЕ'}
                                tab={'completed'}
                                active_tab={active_tab}
                                handleTabChange={handleTabChange}
                            />
                            <TestButton
                                title={'03_МОИ'}
                                tab={'my'}
                                active_tab={active_tab}
                                handleTabChange={handleTabChange}
                            />
                        </div>
                    </HeaderPixel>

                    {/* ACTIVE TAB CONTENT GRID */}
                    {currentTab.tests?.data && currentTab.tests.data.length > 0 ? (
                        <div className="relative z-10 flex flex-col gap-6">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {currentTab.tests.data.map((test) => (
                                    <TestCard
                                        key={test.id}
                                        test={test}
                                        current_user_id={current_user_id}
                                        activeTab={active_tab}
                                        onDelete={currentTab.onDelete}
                                    />
                                ))}
                            </div>

                            <Pagination
                                links={currentTab.tests.links}
                                current_page={currentTab.tests.current_page}
                                last_page={currentTab.tests.last_page}
                                total={currentTab.tests.total}
                                only={currentTab.onlyProp}
                            />
                        </div>
                    ) : (
                        <div className="relative z-10 border-2 border-dashed border-zinc-300 bg-zinc-100/50 p-12 text-center">
                            <p className="text-sm font-bold tracking-wider text-zinc-500 uppercase">
                                // {currentTab.emptyMessage}
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </AuthenticatedLayout>
    );
}

interface TestButtonProps {
    tab: TabType;
    title: string;
    active_tab: TabType;
    handleTabChange: (tab: TabType) => void;
}

const TestButton = ({
    tab,
    title,
    active_tab,
    handleTabChange,
}: TestButtonProps) => {
    return (
        <button
            onClick={() => handleTabChange(tab)}
            className={`clip-corner cursor-pointer border-2 px-3 py-1 text-sm font-black tracking-[0.15em] whitespace-nowrap uppercase shadow-xs transition-all duration-200 ${active_tab === tab
                ? 'border-zinc-950 bg-amber-500 text-zinc-950'
                : 'border-amber-500 bg-zinc-950 text-amber-500 hover:bg-amber-500 hover:text-zinc-950'
                }`}
        >
            [ {title} ]
        </button>
    );
};
