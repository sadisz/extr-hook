import { createWindowVirtualizer } from "@tanstack/solid-virtual";
import { createSignal, For } from "solid-js";

interface VirtualizerProps {
    arr: any[];
    PT: number;
    columnCount: number;
    estimatedHeight: number;
    gap: number;
    children: (item: any) => import("solid-js").JSX.Element;
}

const XWindowVirtualizer = (props: VirtualizerProps) => {
    const [scrollMargin, setScrollMargin] = createSignal(0);

    const totalItems = () => props.arr.length;
    const rowCount = () => Math.ceil(totalItems() / props.columnCount);

    const virtualizer = createWindowVirtualizer({
        get count() {
            return rowCount();
        },
        // 1. Keep this as just the estimated height of the row/card
        estimateSize: () => props.estimatedHeight, 
        overscan: 3,
        get scrollMargin() {
            return scrollMargin();
        },
        // 2. Pass the vertical gap directly to the virtualizer config!
        get gap() {
            return props.gap;
        }
    });

    return (
        <div
            ref={(el) => setScrollMargin(el.offsetTop)}
            class="w-full"
            style={{ "padding-top": `${props.PT}px` }}
        >
            <div
                class="relative w-full"
                style={{
                    height: `${virtualizer.getTotalSize()}px`,
                }}
            >
                <For each={virtualizer.getVirtualItems()}>
                    {(row) => {
                        const startIndex = () => row.index * props.columnCount;
                        const endIndex = () =>
                            Math.min(startIndex() + props.columnCount, totalItems());

                        const rowItems = () =>
                            props.arr.slice(startIndex(), endIndex());

                        const emptySlotsCount = () =>
                            props.columnCount - rowItems().length;

                        return (
                            <div
                                data-index={row.index}
                                ref={(el) => {
                                    el.setAttribute("data-index", row.index.toString());
                                    virtualizer.measureElement(el);
                                }}
                                class="absolute top-0 left-0 flex w-full"
                                style={{
                                    // Row starts will now correctly space out using props.gap
                                    transform: `translateY(${row.start}px)`,
                                    // This handles the horizontal gap between columns inside the row
                                    gap: `${props.gap}px`, 
                                }}
                            >
                                <For each={rowItems()}>
                                    {(item) => (
                                        <div class="flex-1">
                                            {props.children(item)}
                                        </div>
                                    )}
                                </For>

                                <For each={Array.from({ length: emptySlotsCount() })}>
                                    {() => (
                                        <div class="flex-1" aria-hidden="true" />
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

export default XWindowVirtualizer;