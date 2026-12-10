import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
/////////////////////////////////////////////////////////////
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { QuestionItem } from '@/types';
import DeleteTestConfirmationModal from '@/Pages/Test/Partials/DeleteTestConfirmationModal';
import { MaterialPicker } from '@/Pages/Test/Partials/MaterialPicker';
import { EditProps } from '@/Pages/Test/types';



const generateUUID = (): string => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

// Shared by the draft "new question" value input and each saved question's
// value input, so both enforce the same 1-5 single-digit rule identically.
const clampQuestionValue = (rawInput: string): number => {
    const digitsOnly = rawInput.replace(/\D/g, '');

    if (digitsOnly === '') {
        return 1;
    }

    const lastDigit = Number(digitsOnly[digitsOnly.length - 1]);
    return Math.min(5, Math.max(1, lastDigit));
};



function PublishActionBar({
    buttonId,
    isPublished,
    is_published_db,
    onTogglePublish,
    onReset,
    processing,
}: {
    is_published_db: boolean;
    buttonId: string;
    isPublished: boolean;
    onTogglePublish: () => void;
    onReset: () => void;
    processing: boolean;
}) {
    return (
        <div className="flex justify-between">
            <button
                type="button"
                onClick={onReset}
                className="px-5 py-1.5 bg-zinc-300 border-2 border-red-600 text-red-700 text-xs font-black uppercase tracking-wider hover:bg-red-600 hover:text-white transition-colors cursor-pointer clip-corner"
            >
                [ СБРОСИТЬ ]
            </button>
            <div className="flex w-fit gap-2">
                <div className="flex w-full items-center justify-between gap-0">
                    <label
                        htmlFor={buttonId}
                        className={`relative flex h-7 flex-1 cursor-pointer items-center border-b-2 px-2 text-xs font-black tracking-wider text-zinc-900 uppercase select-none before:absolute before:top-0 before:right-0 before:w-4/5 before:border-t-2 before:content-[''] ${isPublished
                            ? 'border-emerald-500 before:border-emerald-500'
                            : 'border-zinc-500 before:border-zinc-500'
                            }`}
                    >
                        {is_published_db ? 'опубликован' : 'опубликовать'}
                    </label>

                    <button
                        id={buttonId}
                        type="button"
                        onClick={onTogglePublish}
                        className={`clip-corner flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-2 outline-hidden focus:outline-hidden ${isPublished
                            ? 'border-emerald-600 bg-emerald-500 text-zinc-950'
                            : 'border-zinc-500 bg-zinc-300 hover:border-zinc-700'
                            }`}
                    >
                        {isPublished && <span className="font-mono text-lg font-black">✓</span>}
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="clip-corner w-full cursor-pointer border-2 border-amber-500 bg-zinc-950 px-5 py-1.5 text-xs font-black tracking-wider text-amber-500 uppercase transition-colors hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-50 text-nowrap"
                >
                    {processing ? 'ОБНОВЛЕНИЕ...' : '// ОБНОВИТЬ_ТЕСТ'}
                </button>
            </div>
        </div>
    );
}

export default function Edit({ auth, test, materials = [] }: EditProps) {
    const resolveInitialQuestions = (): QuestionItem[] => {
        let questions: QuestionItem[] = [];

        if (test.questions && Array.isArray(test.questions)) {
            questions = test.questions;
        } else if (Array.isArray(test.content)) {
            questions = test.content;
        } else if (test.content && typeof test.content === 'object' && 'questions' in test.content && Array.isArray(test.content.questions)) {
            questions = test.content.questions;
        }

        return questions.map((q) => ({
            ...q,
            value: q.value ?? 1,
        }));
    };

    const resolveInitialMaterialIds = (): number[] => test.materials?.map((m) => m.id) ?? [];

    const { data, setData, put, processing, errors } = useForm({
        id: test.id,
        title: test.title || '',
        description: test.description || '',
        questions: resolveInitialQuestions(),
        material_ids: resolveInitialMaterialIds(),
        is_published: Boolean(test.is_published),
    });

    const [questionText, setQuestionText] = useState('');
    const [questionValue, setQuestionValue] = useState<number>(1);
    const [answers, setAnswers] = useState<[string, string, string, string]>(['', '', '', '']);
    const [correctIndex, setCorrectIndex] = useState<number>(0);
    const [draftError, setDraftError] = useState<string | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<'single' | 'all' | null>(null);
    const [targetQuestionId, setTargetQuestionId] = useState<string | null>(null);

    const handleAnswerChange = (index: number, value: string) => {
        const updated: [string, string, string, string] = [...answers];
        updated[index] = value;
        setAnswers(updated);
        if (draftError) setDraftError(null);
    };

    const handleAddQuestion = () => {
        if (!questionText.trim()) {
            setDraftError('Укажите текст вопроса');
            return;
        }

        if (answers.some((a) => !a.trim())) {
            setDraftError('Заполните все 4 варианта ответа');
            return;
        }

        const newQuestion: QuestionItem = {
            id: `q_${generateUUID()}`,
            text: questionText.trim(),
            value: questionValue,
            options: answers.map((ans, idx) => ({
                id: `opt_${generateUUID()}`,
                text: ans.trim(),
                isCorrect: idx === correctIndex,
            })),
        };

        setData('questions', [...data.questions, newQuestion]);

        setQuestionText('');
        setQuestionValue(1);
        setAnswers(['', '', '', '']);
        setCorrectIndex(0);
        setDraftError(null);
    };

    const triggerRemoveQuestionModal = (id: string) => {
        setTargetQuestionId(id);
        setDeleteTarget('single');
        setIsDeleteModalOpen(true);
    };

    const triggerResetQuestionsModal = () => {
        setTargetQuestionId(null);
        setDeleteTarget('all');
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (deleteTarget === 'single' && targetQuestionId) {
            setData('questions', data.questions.filter((q) => q.id !== targetQuestionId));
        } else if (deleteTarget === 'all') {
            setData('questions', []);
        }

        handleCloseModal();
    };

    const handleCloseModal = () => {
        setIsDeleteModalOpen(false);
        setDeleteTarget(null);
        setTargetQuestionId(null);
    };

    const handleUpdateQuestionText = (qId: string, text: string) => {
        setData('questions', data.questions.map((q) => (q.id === qId ? { ...q, text } : q)));
    };

    const handleUpdateQuestionValue = (qId: string, rawInput: string) => {
        const clamped = clampQuestionValue(rawInput);
        setData('questions', data.questions.map((q) => (q.id === qId ? { ...q, value: clamped } : q)));
    };

    const handleUpdateOptionText = (qId: string, optId: string, text: string) => {
        setData('questions', data.questions.map((q) => {
            if (q.id !== qId) return q;
            return {
                ...q,
                options: q.options.map((opt) => (opt.id === optId ? { ...opt, text } : opt)),
            };
        }));
    };

    const handleSetCorrectOption = (qId: string, optId: string) => {
        setData('questions', data.questions.map((q) => {
            if (q.id !== qId) return q;
            return {
                ...q,
                options: q.options.map((opt) => ({ ...opt, isCorrect: opt.id === optId })),
            };
        }));
    };

    const handleTogglePublish = () => {
        setData('is_published', !data.is_published);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('tests.update', test.id));
    };

    console.log(errors)
    return (
        <AuthenticatedLayout
            header={
                <div
                    className="w-full border-b-2 border-white/20 px-4 py-2 font-mono flex items-center justify-between"
                    style={{
                        backgroundImage: `
                            linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
                            linear-gradient(to bottom, #52525b 0%, #3f3f46 80%, #27272a 100%)
                        `,
                        backgroundSize: '16px 16px, 16px 16px, 100% 100%',
                    }}
                >
                    <div className="flex items-center gap-2 text-xs md:text-sm font-mono uppercase tracking-widest relative z-10">
                        <span className="text-zinc-300 font-semibold hover:text-amber-400 transition cursor-pointer">
                            <Link href={route('tests.index')}>тесты</Link>
                        </span>
                        <span className="text-amber-500 font-bold">&gt;&gt;</span>
                        <span className="text-amber-400 font-bold truncate select-none">
                            редактирование теста #{test.id}
                        </span>
                    </div>

                    <div className="flex items-center space-x-2 text-[10px] text-zinc-300 font-bold uppercase tracking-wider">
                        <span className="h-2 w-2 rounded-xs bg-amber-400 animate-pulse duration-3000" />
                        <span>редактирование_теста</span>
                    </div>
                </div>
            }
        >
            <Head title={`Редактирование теста: ${test.title}`} />

            <form
                onSubmit={handleSubmit}
                className="w-full p-4 sm:p-6 font-mono flex flex-col justify-start items-start bg-zinc-400 gap-6"
                style={{
                    backgroundImage: `
                        linear-gradient(to right, rgba(255, 255, 255, 0.1) .5px, transparent .5px),
                        linear-gradient(to bottom, rgba(255, 255, 255, 0.1) .5px, transparent .5px),
                        linear-gradient(to bottom, #52525b 0%, #3f3f46 80%, #27272a 100%)
                    `,
                    backgroundSize: '50px 50px, 50px 50px, 100% 100%',
                }}
            >
                <div
                    className="w-full h-auto p-6 clip-corner border-[3px] border-amber-600 shadow-md"
                    style={{
                        backgroundImage: `
                            linear-gradient(to right, rgba(0, 0, 0, 0.08) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(0, 0, 0, 0.08) 1px, transparent 1px),
                            linear-gradient(to bottom, #d4d4d8 0%, #d4d4d8 90%, #a1a1aa 100%)
                        `,
                        backgroundSize: '16px 16px, 16px 16px, 100% 100%',
                    }}
                >
                    <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-zinc-400">
                        <div className="flex items-center gap-2">
                            <span className="text-amber-600 font-black">//</span>
                            <h3 className="text-base font-black text-zinc-900 uppercase tracking-widest">
                                КОНСТРУКТОР РЕДАКТИРОВАНИЯ
                            </h3>
                        </div>
                        <span className="text-[10px] font-black bg-amber-500 text-zinc-950 px-2 py-0.5 clip-corner">
                            СТАТУС: РЕЖИМ ПРАВКИ
                        </span>
                    </div>

                    <div className="flex xl:flex-row flex-col justify-between xl:gap-10 gap-2">
                        <div className="flex flex-1 w-full min-w-0 flex-col xl:w-2/5">
                            <div className="mb-4">
                                <label className="mb-1 block text-[10px] font-black text-zinc-600 uppercase">
                                    Наименование Теста
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="ВВЕДИТЕ НАЗВАНИЕ..."
                                    required
                                    className="clip-corner w-full border-2 border-zinc-400 bg-zinc-100/90 px-3 py-2.5 text-xs font-bold tracking-wider text-zinc-950 uppercase placeholder-zinc-500 outline-hidden focus:border-amber-600"
                                />
                                {errors.title && <p className="mt-1 text-[10px] font-bold text-red-700 uppercase">[ ОШИБКА ]: {errors.title}</p>}
                            </div>

                            <div className="mb-4 flex flex-1 flex-col">
                                <label className="mb-1 block text-[10px] font-black text-zinc-600 uppercase">
                                    Описание и Инструкции
                                </label>
                                <textarea
                                    rows={3}
                                    name="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="УКАЖИТЕ ОСНОВНЫЕ ТРЕБОВАНИЯ И ВВОДНЫЕ..."
                                    className="clip-corner min-h-24 w-full flex-1 resize-none border-2 border-zinc-400 bg-zinc-100/90 p-3 text-xs font-bold tracking-wider text-zinc-950 uppercase placeholder-zinc-500 outline-hidden focus:border-amber-600"
                                />
                                {errors.description && <p className="mt-1 text-[10px] font-bold text-red-700 uppercase">[ ОШИБКА ]: {errors.description}</p>}
                            </div>

                            <MaterialPicker
                                errors={errors.material_ids}
                                materials={materials}
                                selectedIds={data.material_ids}
                                onChange={(ids) => setData('material_ids', ids)}
                            />
                        </div>

                        <div className="w-full border-t-2 border-zinc-400 xl:w-0 xl:self-stretch xl:border-t-0 xl:border-l-2" />

                        <div className="pt-1 xl:pt-0 xl:w-3/5">
                            <label className="block text-[10px] font-black text-zinc-600 uppercase mb-3">
                                // ДОБАВЛЕНИЕ НОВОГО ВОПРОСА
                            </label>

                            <div className="bg-zinc-200/80 p-4 border-2 border-zinc-400 clip-corner">
                                <div className="mb-4 flex gap-3">
                                    <div className="w-full">
                                        <label className="block text-[10px] font-black text-zinc-600 uppercase mb-1">
                                            Текст Вопроса
                                        </label>
                                        <input
                                            type="text"
                                            value={questionText}
                                            onChange={(e) => {
                                                setQuestionText(e.target.value);
                                                if (draftError) setDraftError(null);
                                            }}
                                            placeholder="ВВЕДИТЕ ТЕКСТ ВОПРОСА..."
                                            className="w-full bg-zinc-100 text-zinc-950 placeholder-zinc-500 text-xs px-3 py-2 font-bold border-2 border-zinc-400 outline-hidden focus:border-amber-600 uppercase tracking-wider clip-corner"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-zinc-600 uppercase mb-1">
                                            Цена Вопроса [1 - 5]
                                        </label>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            value={questionValue}
                                            onChange={(e) => {
                                                setQuestionValue(clampQuestionValue(e.target.value));
                                                if (draftError) setDraftError(null);
                                            }}
                                            placeholder="1-5"
                                            className="w-40 bg-zinc-100 text-zinc-950 placeholder-zinc-500 text-xs px-3 py-2 font-bold border-2 border-zinc-400 outline-hidden focus:border-amber-600 uppercase tracking-wider clip-corner"
                                        />
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-[10px] font-black text-zinc-600 uppercase mb-2">
                                        Варианты Ответов (Отметьте правильный)
                                    </label>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {answers.map((answer, index) => (
                                            <div
                                                key={index}
                                                className={`flex items-center gap-2 p-2 border-2 clip-corner transition-colors ${correctIndex === index
                                                    ? 'bg-emerald-950/10 border-emerald-600'
                                                    : 'bg-zinc-100 border-zinc-400'
                                                    }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setCorrectIndex(index)}
                                                    className={`w-5 h-5 flex items-center justify-center border-2 clip-corner transition-all cursor-pointer shrink-0 ${correctIndex === index
                                                        ? 'bg-emerald-500 border-emerald-600 text-zinc-950'
                                                        : 'bg-zinc-300 border-zinc-500 text-transparent hover:border-zinc-700'
                                                        }`}
                                                >
                                                    <span className="text-[10px] font-black font-mono">✓</span>
                                                </button>

                                                <input
                                                    type="text"
                                                    value={answer}
                                                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                                                    placeholder={`ОТВЕТ #${index + 1}...`}
                                                    className="flex-1 bg-transparent text-zinc-950 placeholder-zinc-500 text-xs font-bold py-1.5 border-b-2 border-zinc-400 outline-hidden focus:border-amber-600 uppercase tracking-wider transition-colors"
                                                />

                                                <span
                                                    className={`text-[9px] font-black uppercase px-1.5 py-0.5 clip-corner shrink-0 ${correctIndex === index
                                                        ? 'bg-emerald-500 text-zinc-950'
                                                        : 'bg-zinc-300 text-zinc-600'
                                                        }`}
                                                >
                                                    {correctIndex === index ? 'ВЕРНО' : 'ОШИБКА'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {draftError && (
                                    <p className="text-red-700 text-[10px] font-bold mb-3 uppercase">
                                        [ ОШИБКА ]: {draftError}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={handleAddQuestion}
                                    className="w-full py-2 bg-zinc-950 border-2 border-amber-500 text-amber-500 text-xs font-black uppercase tracking-wider hover:bg-amber-500 hover:text-zinc-950 transition-colors clip-corner cursor-pointer"
                                >
                                    + ДОБАВИТЬ ВОПРОС В ТЕСТ
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {errors.questions && typeof errors.questions === 'string' && (
                    <p className="text-red-700 text-xs font-bold uppercase bg-zinc-300 p-3 border-2 border-red-600 clip-corner w-full">
                        [ ОШИБКА ВАЛИДАЦИИ ]: {errors.questions}
                    </p>
                )}

                {errors.is_published && (
                    <p className="text-red-700 text-xs font-bold uppercase bg-zinc-300 p-3 border-2 border-red-600 clip-corner w-full">
                        [ ОШИБКА ПУБЛИКАЦИИ ]: {errors.is_published}
                    </p>
                )}

                {data.questions.length > 0 && (
                    <div
                        className="w-full flex flex-col gap-2 h-auto p-6 clip-corner border-[3px] border-amber-600 shadow-md bg-zinc-300"
                        style={{
                            backgroundImage: `
                                linear-gradient(to right, rgba(0, 0, 0, 0.08) 1px, transparent 1px),
                                linear-gradient(to bottom, rgba(0, 0, 0, 0.08) 1px, transparent 1px)
                            `,
                            backgroundSize: '16px 16px',
                        }}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-amber-600 font-black">//</span>
                                <h3 className="text-base font-black text-zinc-900 uppercase tracking-widest">
                                    ДОБАВЛЕННЫЕ ВОПРОСЫ В ТЕСТ ({data.questions.length})
                                </h3>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-600 font-black uppercase">
                                ОЧЕРЕДЬ ЗАПИСИ
                            </span>
                        </div>

                        <div className="w-full border-t-2 border-zinc-400 self-stretch border-l-2" />

                        <PublishActionBar
                            is_published_db={test.is_published}
                            buttonId="publish-button-top"
                            isPublished={data.is_published}
                            onTogglePublish={handleTogglePublish}
                            onReset={triggerResetQuestionsModal}
                            processing={processing}

                        />

                        <div className="w-full border-t-2 border-zinc-400 self-stretch border-l-2" />

                        <ul className="space-y-4">
                            {data.questions.map((q, idx) => {
                                const questionTextError = errors[`questions.${idx}.text` as keyof typeof errors];

                                return (
                                    <li
                                        key={q.id}
                                        className="bg-zinc-100 p-4 border-2 border-zinc-400 hover:border-amber-600 clip-corner transition-colors"
                                    >
                                        <div className="flex items-start justify-between gap-3 mb-1">
                                            <div className="flex items-center gap-2 flex-1">
                                                <span className="text-amber-600 font-black text-xs font-mono shrink-0">
                                                    [{idx + 1}]
                                                </span>
                                                <input
                                                    type="text"
                                                    value={q.text}
                                                    onChange={(e) => handleUpdateQuestionText(q.id, e.target.value)}
                                                    className="w-full bg-transparent text-xs font-bold text-zinc-950 uppercase tracking-wide py-1 border-b-2 border-zinc-400 outline-hidden focus:border-amber-600 transition-colors"
                                                />
                                            </div>

                                            <div className="flex items-center gap-1 shrink-0">
                                                <label className="text-[9px] font-black text-zinc-600 uppercase">
                                                    Цена:
                                                </label>
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    value={q.value}
                                                    onChange={(e) => handleUpdateQuestionValue(q.id, e.target.value)}
                                                    className="w-10 text-center bg-zinc-200 text-zinc-950 text-xs font-black py-1 border-2 border-zinc-400 outline-hidden focus:border-amber-600 clip-corner"
                                                />
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => triggerRemoveQuestionModal(q.id)}
                                                className="text-red-700 hover:bg-red-200/60 font-black text-[10px] px-2 py-0.5 border border-red-500 clip-corner cursor-pointer uppercase shrink-0 transition-colors"
                                            >
                                                [ УДАЛИТЬ ]
                                            </button>
                                        </div>
                                        {questionTextError && (
                                            <p className="text-red-700 text-[10px] font-bold mb-3 uppercase">
                                                [ ОШИБКА ]: {String(questionTextError)}
                                            </p>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 mt-2 border-t border-zinc-300">
                                            {q.options.map((opt, oIdx) => {
                                                const optionTextError = errors[`questions.${idx}.options.${oIdx}.text` as keyof typeof errors];

                                                return (
                                                    <div key={opt.id} className="flex flex-col gap-1">
                                                        <div
                                                            className={`flex items-center gap-2 p-2 border-2 clip-corner transition-colors ${opt.isCorrect
                                                                ? 'bg-emerald-950/10 border-emerald-600'
                                                                : 'bg-zinc-200/60 border-zinc-400'
                                                                }`}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSetCorrectOption(q.id, opt.id)}
                                                                className={`w-5 h-5 flex items-center justify-center border-2 clip-corner transition-all cursor-pointer shrink-0 ${opt.isCorrect
                                                                    ? 'bg-emerald-500 border-emerald-600 text-zinc-950'
                                                                    : 'bg-zinc-300 border-zinc-500 text-transparent hover:border-zinc-700'
                                                                    }`}
                                                            >
                                                                <span className="text-[10px] font-black font-mono">✓</span>
                                                            </button>

                                                            <span className="text-xs text-zinc-500 font-mono shrink-0">
                                                                {oIdx + 1}.
                                                            </span>

                                                            <input
                                                                type="text"
                                                                value={opt.text}
                                                                onChange={(e) =>
                                                                    handleUpdateOptionText(q.id, opt.id, e.target.value)
                                                                }
                                                                className="flex-1 bg-transparent text-zinc-950 text-xs font-bold py-1 border-b-2 border-zinc-400 outline-hidden focus:border-amber-600 uppercase tracking-wider transition-colors"
                                                            />

                                                            <span
                                                                className={`text-[9px] font-black uppercase px-1.5 py-0.5 clip-corner shrink-0 ${opt.isCorrect
                                                                    ? 'bg-emerald-500 text-zinc-950'
                                                                    : 'bg-zinc-300 text-zinc-600'
                                                                    }`}
                                                            >
                                                                {opt.isCorrect ? 'ВЕРНО' : 'ОШИБКА'}
                                                            </span>
                                                        </div>
                                                        {optionTextError && (
                                                            <p className="text-red-700 text-[9px] font-bold uppercase">
                                                                [ ОШИБКА ]: {String(optionTextError)}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="w-full border-t-2 border-zinc-400 self-stretch border-l-2" />

                        <PublishActionBar
                            is_published_db={test.is_published}
                            buttonId="publish-button-bottom"
                            isPublished={data.is_published}
                            onTogglePublish={handleTogglePublish}
                            onReset={triggerResetQuestionsModal}
                            processing={processing}
                        />

                        <div className="w-full border-t-2 border-zinc-400 self-stretch border-l-2" />
                    </div>
                )}
            </form>

            <DeleteTestConfirmationModal
                show={isDeleteModalOpen}
                onClose={handleCloseModal}
                onConfirm={handleConfirmDelete}
                itemName={
                    deleteTarget === 'all'
                        ? 'ВСЕ ВОПРОСЫ ТЕСТА'
                        : data.questions.find((q) => q.id === targetQuestionId)?.text || 'ВЫБРАННЫЙ ВОПРОС'
                }
            />
        </AuthenticatedLayout>
    );
}
