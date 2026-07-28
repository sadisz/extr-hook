import { ChevronDown, Plus, Search } from "lucide-solid";
import { createSignal, Show } from "solid-js";


const Stock = () => {


    const [search, setSearch] = createSignal("");
    const [filter, setFilter] = createSignal("All Platforms");

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };


    return (
        <>
            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            Stocks
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your product stocks.
                        </p>
                    </div>

                    <button class="flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200 active:shadow-none"
                    >
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
                </div>
                <div class="flex items-center justify-between rounded-full h-10 w-full order-2 lg:order-1 gap-2 mb-4">
                    <div class="flex flex-row lg:gap-1 gap-2 w-full lg:w-auto">
                        <span class="input border border-base-content/8 w-full lg:w-sm outline-none rounded-full shadow-none">
                            <Search class="h-5 w-5" />
                            <input type="text"
                                value={search()}
                                onInput={(e) => setSearch(e.currentTarget.value)}
                                placeholder="Search" class="grow" />
                            <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                        </span>
                    </div>

                    <div class="dropdown dropdown-end">
                        <button
                            tabindex={0}
                            class="group flex h-10 w-full bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95 active:shadow-none"
                        >

                            <span class="hidden sm:inline">{filter()}</span>

                            <ChevronDown
                                size={14}
                                class="shrink-0 opacity-70 transition-transform duration-200"
                            />
                        </button>

                        <div tabindex={0} class="dropdown-content z-50 mt-2 w-48 rounded-xl border border-base-300 bg-theme-cs shadow-sm">
                            <div class="flex flex-col gap-3">
                                <div class="max-h-64 space-y-1 overflow-y-auto px-2 mx-1 my-2">
                                    <button
                                        type="button"
                                        class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                        classList={{
                                            "bg-base-200 border border-base-content/8":
                                                filter() === "All Platforms",
                                            "hover:bg-base-content/5 border border-transparent":
                                                filter() !== "All Platforms",
                                        }}
                                        onClick={() => {
                                            setFilter("All Platforms");
                                            closeDropdown();
                                        }}
                                    >
                                        <span class="relative z-10">All Platforms</span>
                                    </button>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <Show when={true}>
                    <div class="flex flex-col items-center justify-center py-20 px-4 text-center bg-theme-cs-content rounded-2xl border border-dashed border-base-content/5 mt-6">
                        <div class="bg-gray-50 p-4 rounded-full mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"></path></svg>
                        </div>
                        <h2 class="text-lg font-semibold text-gray-700 mb-2">No Stocks found</h2>
                        <p class="text-sm text-gray-500">You haven't added any stocks yet. Click the "Add" button to create a new stock.</p>
                    </div>
                </Show>
            </div>
        </>
    );
};

export default Stock;