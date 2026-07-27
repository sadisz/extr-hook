import { createWindowVirtualizer } from "@tanstack/solid-virtual";
import { createSignal, For } from "solid-js";

interface VirtualizerProps {
    arr: any[];
    PT: number;
    columnCount: number;
    cardHeight: number;
    gap: number;
    children: (item: any) => import("solid-js").JSX.Element;
}

const WindowVirtualizer = (props: VirtualizerProps) => {
    const [scrollMargin, setScrollMargin] = createSignal(0);

    const totalItems = () => props.arr.length;
    const rowCount = () => Math.ceil(totalItems() / props.columnCount);

    const virtualizer = createWindowVirtualizer({
        initialOffset: 0,
        enabled: true,
        get count() { return rowCount(); },
        estimateSize: (index) => {
            const isLastRow = index === rowCount() - 1;
            return isLastRow ? props.cardHeight : props.cardHeight + props.gap;
        },
        overscan: 3,
        get scrollMargin() {
            return scrollMargin();
        },
    });

    return (
        <div
            ref={(el) => setScrollMargin(el.offsetTop)}
            class="w-full"
            style={{ "padding-top": `${props.PT}px` }}
        >
            <div
                class="w-full relative"
                style={{ height: `${virtualizer.getTotalSize()}px` }}
            >
                <For each={virtualizer.getVirtualItems()}>
                    {(row) => {
                        // ✅ FIX: Turn these into reactive getters (functions)
                        const startIndex = () => row.index * props.columnCount;
                        const endIndex = () => Math.min(startIndex() + props.columnCount, totalItems());

                        // Now these will re-evaluate every time props.columnCount changes
                        const rowItems = () => props.arr.slice(startIndex(), endIndex());
                        const emptySlotsCount = () => props.columnCount - rowItems().length;

                        return (
                            <div
                                class="absolute top-0 left-0 w-full flex"
                                style={{
                                    height: `${props.cardHeight}px`,
                                    transform: `translateY(${row.start}px)`,
                                    gap: `${props.gap}px`,
                                }}
                            >
                                {/* ✅ FIX: Call rowItems() as a function */}
                                <For each={rowItems()}>
                                    {(item) => (
                                        <div class="flex-1" style={{ height: `${props.cardHeight}px` }}>
                                            {props.children(item)}
                                        </div>
                                    )}
                                </For>

                                {/* ✅ FIX: Call emptySlotsCount() as a function */}
                                <For each={Array.from({ length: emptySlotsCount() })}>
                                    {() => (
                                        <div class="flex-1" style={{ height: `${props.cardHeight}px` }} aria-hidden="true" />
                                    )}
                                </For>
                            </div>
                        );
                    }}
                </For>
            </div>
        </div>
    );
};


export default WindowVirtualizer;