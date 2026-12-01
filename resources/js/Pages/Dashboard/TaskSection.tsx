import { SectionHeader } from "./SectionHeader";
import { TaskCard } from "./TaskCard";

const TASKS_DATA = [
    {
        id: 1,
        title: "Основы квантовых вычислений",
        desc: "Module 4: Superposition states and entanglement principles.",
        progress: 75,
        icon: "code",
    },
    {
        id: 2,
        title: "Этичный дизайн ИИ",
        desc: "Submit final case study on algorithmic bias mitigation.",
        progress: 42,
        icon: "paintbrush",
    },
    {
        id: 3,
        title: "Анализ глобального рынка",
        desc: "Review economic trends in decentralized finance sectors.",
        progress: 90,
        icon: "globe",
    },
];

// Programmatic background telemetry configurations matching GroupSection layout structure
const TASK_WATERMARK_TEXT = "задачи";
const TASK_WATERMARK_POSITIONS = ["left-[10%]", "left-[70%]"];

const TaskSection = () => {
    const totalTasks = TASKS_DATA.length;

    return (
        <section className="">
            {/* Core Tactical Terminal Enclosure - Synchronized with GroupSection Chassis */}
            <div className="relative py-2 px-8 bg-zinc-50 border border-zinc-300 overflow-hidden select-none clip-corner">

                {/* Background Blueprint Matrix Grid Pattern */}
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none z-0"></div>

                {/* Programmatically Generated Task Matrix Background Watermarks */}
                {TASK_WATERMARK_POSITIONS.map((position, idx) => (
                    <div
                        key={idx}
                        className={`absolute top-20 ${position} text-9xl font-black text-zinc-900/2 font-mono pointer-events-none transform -rotate-6 z-0 uppercase`}
                    >
                        {TASK_WATERMARK_TEXT}
                    </div>
                ))}

                <SectionHeader
                    title={'Текущие задачи'}
                    sub_title={`${totalTasks} задачи_всего`}
                    subtext={'Назначенные системные операционные директивы'}
                    button_text="Посмотреть все" />

                {/* Grid Array Deployment Frame */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {TASKS_DATA.map((task) => (
                        <TaskCard
                            id={String(task.id)}
                            key={task.id}
                            title={task.title}
                            desc={task.desc}
                            progress={task.progress}
                            icon={task.icon} colorClass={""} gradientClass={""} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export { TaskSection };