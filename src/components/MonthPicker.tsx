import { type Component, createSignal, createMemo, createEffect } from "solid-js";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-solid";

type Props = {
    value?: Date | string | null;
    onChange?: (d: string) => void;
    minYear?: number;
    maxYear?: number;
    class?: string;
};

const MonthPicker: Component<Props> = (props) => {
    const minYear = () => props.minYear ?? 1999;
    const maxYear = () => props.maxYear ?? 2099;

    const parseValue = (val: Date | string | null | undefined): Date | null => {
        if (!val) return null;

        if (val instanceof Date) {
            return isNaN(val.getTime()) ? null : val;
        }

        if (typeof val === "string") {
            const date = new Date(`${val}-02T12:00:00`);
            return isNaN(date.getTime()) ? null : date;
        }

        return null;
    };

    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        return `${year} - ${month}`;
    };

    const hideElement = () => {
        (document.activeElement as HTMLElement | null)?.blur();
    };

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const parsedDate = createMemo(() => parseValue(props.value));

    const formattedDate = createMemo(() =>
        formatDate(parsedDate() ?? new Date())
    );

    const [viewedYear, setViewedYear] = createSignal(
        Math.max(
            minYear(),
            Math.min(
                maxYear(),
                parsedDate()?.getFullYear() ?? new Date().getFullYear()
            )
        )
    );

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const selectedYear = createMemo(() => parsedDate()?.getFullYear());
    const selectedMonth = createMemo(() => parsedDate()?.getMonth());

    createEffect(() => {
        const pd = parsedDate();

        if (!pd) return;

        const year = pd.getFullYear();

        if (year >= minYear() && year <= maxYear()) {
            setViewedYear(year);
        }
    });

    const handleFocus = () => {
        const year = parsedDate()?.getFullYear() ?? new Date().getFullYear();
        setViewedYear(Math.max(minYear(), Math.min(maxYear(), year)));
    };

    const prevYear = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (viewedYear() > minYear()) {
            setViewedYear((y) => Math.max(minYear(), y - 1));
        }
    };

    const nextYear = (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (viewedYear() < maxYear()) {
            setViewedYear((y) => Math.min(maxYear(), y + 1));
        }
    };

    const selectMonth = (monthIndex: number) => {
        const day = parsedDate()?.getDate() ?? 1;

        const newDate = new Date(viewedYear(), monthIndex, 1);

        const daysInMonth = new Date(
            viewedYear(),
            monthIndex + 1,
            0
        ).getDate();

        newDate.setDate(Math.min(day, daysInMonth));

        props.onChange?.(
            `${newDate.getFullYear()}-${String(
                newDate.getMonth() + 1
            ).padStart(2, "0")}`
        );

        hideElement();
    };

    return (
        <div class="dropdown dropdown-end w-auto">
            <button
                tabindex={0}
                class={`flex flex-row h-10 w-full bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95 ${props.class ?? ""}`}
                onFocus={handleFocus}
            >
                <Calendar class="w-4 h-4" />
                {formattedDate()}
            </button>

            <ul
                tabindex={-1}
                class="menu dropdown-content bg-theme-cs rounded-box z-1 mt-2 w-64 px-2 py-3 shadow-sm"
            >
                <div class="mb-1 flex items-center mx-2">
                    <div
                        class="flex-1 flex items-center justify-center"
                        onMouseDown={prevYear}
                    >
                        <button
                            class="btn btn-ghost btn-circle h-9 w-9 px-0 py-0"
                            disabled={viewedYear() <= minYear()}
                            tabindex={-1}
                        >
                            <ChevronLeft class="h-5 w-5" stroke-width={3} />
                        </button>
                    </div>

                    <span class="flex-4 flex items-center justify-center text-sm font-semibold text-base-content/80">
                        {viewedYear()}
                    </span>

                    <div
                        class="flex-1 flex items-center justify-center"
                        onMouseDown={nextYear}
                    >
                        <button
                            class="btn btn-ghost btn-circle h-9 w-9 px-0 py-0"
                            disabled={viewedYear() >= maxYear()}
                            tabindex={-1}
                        >
                            <ChevronRight class="h-5 w-5" stroke-width={3} />
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-1">
                    {months.map((month, monthIndex) => {
                        const isSelected = () =>
                            selectedYear() === viewedYear() &&
                            selectedMonth() === monthIndex;

                        const isCurrent = () =>
                            currentYear === viewedYear() &&
                            currentMonth === monthIndex;



                        return (
                            <button
                                class={`flex rounded-full w-full items-center justify-center hover:bg-base-content/5 active:bg-base-content/5 h-8 text-xs font-medium`}

                                classList={{
                                    "bg-base-content/5": isCurrent() && !isSelected(),
                                    "bg-base-200 border border-base-content/8": isSelected()
                                }}
                                onClick={() => selectMonth(monthIndex)}
                            >
                                {month}
                            </button>
                        );
                    })}
                </div>
            </ul>
        </div>
    );
};

export default MonthPicker;