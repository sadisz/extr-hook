import { Search } from "lucide-solid";
import { createMemo, createSignal, For, Show } from "solid-js";
import { createVirtualizer } from "@tanstack/solid-virtual";
import CSPickerCard from "./CSPickerCard";
import { useHook } from "../context/HookProvider";

interface StateProps {
    onPick?: (token: string, name: string, platform: string) => void;
}

export default function CustomerPicker(props: StateProps) {
    const { customerData } = useHook();
    const [search, setSearch] = createSignal("");

    let parentRef!: HTMLDivElement;

    const data = createMemo(() => {
        const rawData = customerData() ?? [];

        const searchLower = search().toLowerCase().trim();
        const searchKeywords = searchLower.split(" ").filter(Boolean);

        const none = {
            name: "None",
            contact: "@rentflix",
            token: "",
            platform: "Others",
            uid: "",
        };

        return [none, ...rawData].filter((item) => {
            if (searchKeywords.length === 0) return true;

            const searchable = `
                ${item.name.toLowerCase()}
                ${item.contact.toLowerCase()}
            `;

            return searchKeywords.every((keyword) =>
                searchable.includes(keyword)
            );
        });
    });

    const virtualizer = createVirtualizer({
        get count() {
            return data().length;
        },
        getScrollElement: () => parentRef,
        // 72px card height + 8px gap = 80px total row slot
        estimateSize: () => 80,
        overscan: 5,
    });

    return (
        <>
            <div class="flex flex-row lg:gap-1 gap-2 w-full mb-3">
                <span class="input border border-base-content/8 w-full outline-none rounded-full shadow-none">
                    <Search class="h-5 w-5" />
                    <input
                        type="text"
                        placeholder="Search"
                        class="grow"
                        value={search()}
                        onInput={(e) => setSearch(e.currentTarget.value)}
                    />
                    <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                </span>
            </div>

            <div
                ref={parentRef}
                class="max-h-[55vh] min-h-[55vh] overflow-y-auto scrollbar-hide"
            >
                <Show
                    when={data().length > 0}
                    fallback={
                        <div class="flex items-center justify-center h-50 font-satoshi-medium font-medium">
                            No Customer found.
                        </div>
                    }
                >
                    <div
                        style={{
                            height: `${virtualizer.getTotalSize()}px`,
                            width: "100%",
                            position: "relative",
                        }}
                    >
                        <For each={virtualizer.getVirtualItems()}>
                            {(virtualRow) => {
                                const customer = () => data()[virtualRow.index];
                                return (
                                    /* CRITICAL FIX: Only render if the customer exists in the new filtered array */
                                    <Show when={customer()}>
                                        {(cust) => (
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    top: 0,
                                                    left: 0,
                                                    width: "100%",
                                                    // Map height to the size TanStack expects (80px)
                                                    height: `${virtualRow.size}px`,
                                                    transform: `translateY(${virtualRow.start}px)`,
                                                }}
                                            >
                                                {/* Enforce your 72px visual card size here so the 8px acts as a gap */}
                                                <div class="h-18">
                                                    <CSPickerCard
                                                        cus_name={cust()?.name ?? ""}
                                                        cus_contact={cust()?.contact ?? ""}
                                                        cus_token={String(cust()?.uid ?? "")}
                                                        cus_platform={cust()?.platform ?? ""}
                                                        onPick={props.onPick}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </Show>
                                );
                            }}
                        </For>
                    </div>
                </Show>
            </div>
        </>
    );
}