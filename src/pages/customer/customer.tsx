import { ArrowDownAZ, ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarArrowDown, ChevronDown, ListFilter, Plus, Search, UsersRound } from "lucide-solid";
import { Portal } from "solid-js/web";
import CreateCustomer from "./modals/create_customer";
import { createMemo, createSignal, For, Match, Show, Switch } from "solid-js";
import CustomerCard from "./components/customer_card";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import { useHook } from "../../context/HookProvider";
import DeleteModal from "../../components/DeleteModal";
import EditCustomer from "./modals/edit_customer";

const Customer = () => {

    const { customerData, setCustomerData } = useHook();

    const sortOptions = [
        "Default",
        "A-Z",
        "New to Old",
        "Owned: High to Low",
        "Owned: Low to High",
    ];

    const [search, setSearch] = createSignal("");
    const [sortBy, setSortBy] = createSignal("Default");

    const [showCreateCustomerModal, setCreateCustomerModal] = createSignal(false);
    const [showDeleteModal, setShowDeleteModal] = createSignal({ id: "N", c: false });
    const [showEditModal, setShowEditModal] = createSignal({ id: "N", c: false });

    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);
    const xcustomer = () => customerData() || [];

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    const xz = createMemo(() => {
        const query = search().trim().toLowerCase();

        const list = xcustomer().filter((t) => {
            return (
                !query ||
                t.name.toLowerCase().includes(query) ||
                t.contact.toLowerCase().includes(query) ||
                t.token.toLowerCase().includes(query) ||
                t.note.toLowerCase().includes(query)
            );
        });

        switch (sortBy()) {
            case "A-Z":
                return [...list].sort((a, b) =>
                    a.name.localeCompare(b.name)
                );

            case "New to Old":
                return [...list].sort(
                    (a, b) =>
                        new Date(b.reg_date).getTime() -
                        new Date(a.reg_date).getTime()
                );

            case "Owned: High to Low":
                return [...list].sort(
                    (a, b) =>
                        (b.active_product ?? 0) -
                        (a.active_product ?? 0)
                );

            case "Owned: Low to High":
                return [...list].sort(
                    (a, b) =>
                        (a.active_product ?? 0) -
                        (b.active_product ?? 0)
                );

            case "Default":
            default:
                return list;
        }
    });

    return (

        <>
            <Portal mount={document.getElementById("m-root")!}>
                <CreateCustomer
                    showCreateCustomerModal={showCreateCustomerModal}
                    setCreateCustomerModal={setCreateCustomerModal}
                    onSuccess={(cs_dat) => {
                        setCustomerData(prev => [{
                            uid: cs_dat.uid,
                            name: cs_dat.name,
                            contact: cs_dat.contact,
                            platform: cs_dat.platform,
                            token: cs_dat.token,
                            active: cs_dat.active,
                            note: cs_dat.note
                        }, ...prev]);
                    }}
                />
                <EditCustomer
                    data={() => {
                        const customer = xcustomer().find(
                            cus => cus.uid === showEditModal().id
                        );

                        return {
                            uid: customer?.uid || "",
                            name: customer?.name || "",
                            contact: customer?.contact || "",
                            platform: customer?.platform || "WhatsApp",
                            token: customer?.token || "",
                            note: customer?.note || ""
                        };
                    }}
                    showEditCustomerModal={() => showEditModal().c}
                    setEditCustomerModal={setShowEditModal}
                    onSuccess={(cs) => {
                        setCustomerData(prev => prev.map(t => t.uid === cs.uid ? cs : t));
                        setShowEditModal({ id: "", c: false });
                    }}
                />

                <DeleteModal
                    showDeleteModal={() => showDeleteModal().c}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={showDeleteModal().id}
                    delete_msg="Deleting Customer..."
                    href='/api/customer.php?k=delete-customer'
                    onSuccess={() => {
                        setCustomerData(prev => prev.filter(cus => cus.uid !== showDeleteModal().id));
                        setShowDeleteModal({ id: "", c: false });
                    }}
                />


            </Portal>
            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            Customers <span class="ml-2 inline-flex items-center rounded-full bg-linear-to-r from-lime-200 to-lime-300 px-2.5 py-0.5 text-xs sm:text-sm font-semibold text-lime-900 shadow-sm ring-1 ring-lime-400/30">
                                {xcustomer().length}
                            </span>
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your customers and their details
                        </p>
                    </div>

                    <button class="flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200 active:shadow-none"
                        onClick={() => {
                            setCreateCustomerModal(true);
                        }}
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
                            <span class="truncate flex-1 text-center">
                                <Switch>
                                    <Match when={sortBy() === "Default"}>
                                        <ListFilter class="h-5 w-5 text-base-content/70" />
                                    </Match>

                                    <Match when={sortBy() === "A-Z"}>
                                        <ArrowDownAZ class="h-5 w-5 text-primary" />
                                    </Match>

                                    <Match when={sortBy() === "New to Old"}>
                                        <CalendarArrowDown class="h-5 w-5 text-info" />
                                    </Match>

                                    <Match when={sortBy() === "Owned: High to Low"}>
                                        <ArrowDownWideNarrow class="h-5 w-5 text-success" />
                                    </Match>

                                    <Match when={sortBy() === "Owned: Low to High"}>
                                        <ArrowUpNarrowWide class="h-5 w-5 text-warning" />
                                    </Match>
                                </Switch>
                            </span>
                            <span class="hidden sm:inline">{sortBy()}</span>

                            <ChevronDown
                                size={14}
                                class="shrink-0 opacity-70 transition-transform duration-200"
                            />
                        </button>

                        <div tabindex={0} class="dropdown-content z-50 mt-2 w-48 rounded-xl border border-base-300 bg-theme-cs shadow-sm">
                            <div class="flex flex-col gap-3">
                                <div class="max-h-64 space-y-1 overflow-y-auto px-2 mx-1 my-2">
                                    <For each={sortOptions}>
                                        {(option) => (
                                            <button
                                                type="button"
                                                class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                                classList={{
                                                    "bg-base-200 border border-base-content/8":
                                                        sortBy() === option,
                                                    "hover:bg-base-content/5 border border-transparent":
                                                        sortBy() !== option,
                                                }}
                                                onClick={() => {
                                                    setSortBy(option);
                                                    closeDropdown();
                                                }}
                                            >
                                                <span class="relative z-10">{option}</span>
                                            </button>
                                        )}
                                    </For>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <WindowVirtualizer arr={xz()} columnCount={layout()} cardHeight={232} gap={12} PT={0}>
                    {(customer) => (
                        <CustomerCard
                            name={customer.name}
                            contact={customer.contact}
                            platform={customer.platform}
                            token={customer.token}
                            active={customer.active_product ?? 0}
                            note={customer.note}
                            uid={customer.uid}
                            onDelete={(id) => {
                                setShowDeleteModal({ id, c: true });
                            }}
                            onEdit={(id) => {
                                setShowEditModal({ id, c: true });
                            }}
                        />
                    )}
                </WindowVirtualizer>
                <Show when={xz().length === 0}>

                    <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                        <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                            <UsersRound class="w-8 h-8 text-base-content/50" />
                        </div>

                        <h3 class="text-lg font-semibold text-base-content">
                            No Customers Found
                        </h3>

                        <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                            There are currently no customers to display.
                        </p>
                    </div>

                </Show>
            </div>
        </>
    );
};

export default Customer;