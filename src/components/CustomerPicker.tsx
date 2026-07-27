import { Search } from "lucide-solid";
import { createMemo, createSignal, Show } from "solid-js";
import CSPickerCard from "./CSPickerCard";
import WindowVirtualizer from "./WindowVirtualizer";
import { useHook } from "../context/HookProvider";

interface StateProps {
    onPick?: (token: string, name: string, platform: string) => void;
}

export default function CustomerPicker(props: StateProps) {
    const { customerData } = useHook();

    const [search, setSearch] = createSignal("");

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

    return (
        <>

            <div class="flex flex-row lg:gap-1 gap-2 w-full mb-3">
                <span class="input border border-base-content/8 w-full outline-none rounded-full shadow-none">
                    <Search class="h-5 w-5" />
                    <input type="text"
                        placeholder="Search" class="grow"
                        value={search()}
                        onInput={(e) => setSearch(e.currentTarget.value)}
                    />
                    <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                </span>
            </div>

            <div class="max-h-[55vh] min-h-[55vh] overflow-y-auto no-scrollbar">
                <Show
                    when={data().length > 0}
                    fallback={
                        <div class="flex items-center justify-center h-50 font-satoshi-medium font-medium">
                            No Customer found.
                        </div>
                    }
                >
                    <WindowVirtualizer
                        arr={data()}
                        columnCount={1}
                        cardHeight={72}
                        gap={8}
                        PT={0}
                    >
                        {(customer) => (
                            <CSPickerCard
                                cus_name={customer.name}
                                cus_contact={customer.contact}
                                cus_token={String(customer.uid)}
                                cus_platform={customer.platform}
                                onPick={props.onPick}
                            />
                        )}
                    </WindowVirtualizer>
                </Show>
            </div>
        </>
    );
}