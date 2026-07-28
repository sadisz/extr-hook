import { ArrowUpDown, ChevronDown, Grid2x2Plus, Plus, Search } from "lucide-solid";
import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import MonthPicker from "../../components/MonthPicker";
import { Portal } from "solid-js/web";
import AddTransaction from "./modals/create_transaction";
import { useHook } from "../../context/HookProvider";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import TransactionCard from "./components/TransactionCard";
import EditTransaction from "./modals/edit_transaction";
import DeleteModal from "../../components/DeleteModal";
import Dock_Mobile from "../../ux/dock_mobile";
import { A } from "@solidjs/router";


const Transactions = () => {

    const { yearMonth, setYearMonth, expenseState, setFetch } = useHook();

    const { expenseCategories } = useHook();
    const { transactionData, setTransactionData } = useHook();

    const xtransactions = () => transactionData() || [];
    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);

    const [filter, setFilter] = createSignal({
        type: "all",
        category: "all"
    });

    const xcategories = createMemo(() => {
        const categories = expenseCategories() ?? [];
        const type = filter().type;

        if (type === "all") return categories;

        return categories.filter(cat => cat.cat_type === type);
    });

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    const [showAddTransactionModal, setShowAddTransactionModal] = createSignal(false);
    const [showEditTransactionModal, setShowEditTransactionModal] = createSignal({ uid: "", show: false });
    const [showDeleteModal, setShowDeleteModal] = createSignal({ uid: "", show: false });

    const [search, setSearch] = createSignal("");

    const xz = createMemo(() => {
        const query = search().trim().toLowerCase();
        const { type, category } = filter();

        return xtransactions().filter((t) => {
            const matchesSearch =
                !query ||
                t.title.toLowerCase().includes(query) ||
                t.category.toLowerCase().includes(query) ||
                t.amount.toString().includes(query) ||
                t.date.toLowerCase().includes(query) ||
                t.type.toLowerCase().includes(query);

            const matchesType =
                type === "all" || t.type.toLowerCase() === type.toLowerCase();

            const matchesCategory =
                category === "all" || t.category_id.includes(category);

            return matchesSearch && matchesType && matchesCategory;
        });
    });

    const { menu_expense, setDockPadding } = useHook();

    onMount(() => setDockPadding(true));

    onCleanup(() => setDockPadding(false));

    return (
        <>
            <Portal mount={document.getElementById("m-root")!}>
                <Dock_Mobile >
                    <div
                        class="grid w-full h-full gap-2 items-center"
                        style={{ "grid-template-columns": `repeat(${menu_expense().length}, minmax(0, 1fr))` }}
                    >
                        {menu_expense().map((item) => (
                            <A
                                href={`/e/${item.menu}`}
                                classList={{
                                    "flex flex-col items-center justify-center rounded-full gap-1 text-xs sm:text-sm font-medium w-full h-full text-center": true,
                                    "bg-linear-to-r from-lime-200 to-lime-300 text-gray-800":
                                        item.menu === "transactions",
                                }}
                            >
                                {item.icon()}
                                <span class="truncate w-full px-1">
                                    {item.menu.charAt(0).toUpperCase() + item.menu.slice(1)}
                                </span>
                            </A>
                        ))}
                    </div>
                </Dock_Mobile>
                <AddTransaction
                    showAddTransactionModal={showAddTransactionModal}
                    setShowAddTransactionModal={setShowAddTransactionModal}
                    onSuccess={(transaction) => {
                        // Update the transaction data in the hook
                        setTransactionData(prev => [transaction, ...prev]);
                    }}
                />
                <EditTransaction
                    showEditTransactionModal={() => showEditTransactionModal().show}
                    setShowEditTransactionModal={setShowEditTransactionModal}
                    data={() => {
                        const transaction = xtransactions().find(t => t.uid === showEditTransactionModal().uid);
                        return {
                            id: transaction?.uid || "",
                            type: transaction?.type || "expense",
                            title: transaction?.title || "",
                            amount: String(transaction?.amount) || "",
                            date: transaction?.date || "",
                            category: transaction?.category || "",
                            category_id: transaction?.category_id || "NA"
                        };
                    }}

                    onSuccess={(transaction) => {
                        setTransactionData(prev => prev.map(t => t.uid === transaction.uid ? transaction : t));
                    }}
                />
                <DeleteModal
                    showDeleteModal={() => showDeleteModal().show}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={showDeleteModal().uid}
                    delete_msg="Deleting Transaction..."
                    href='/api/expense.php?k=delete-transaction'
                    onSuccess={() => {
                        setTransactionData(prev => prev.filter(t => t.uid !== showDeleteModal().uid));
                        setShowDeleteModal({ uid: "", show: false });
                    }}
                />
            </Portal>
            <div class="w-full px-4 md:px-8 py-4">

                {/* Header: "Transactions" + Month Picker */}

                <div class="flex flex-row justify-between items-center gap-2 mb-4">
                    <div class="min-w-0 flex-1 mr-1">
                        <h1 class="text-xl sm:text-2xl md:text-2xl font-bold text-base-content/90 tracking-tight">
                            Transactions
                        </h1>
                        <p class="text-base-content/60 text-xs sm:text-sm mt-0.5 truncate">
                            Manage your income and expense transactions
                        </p>
                    </div>

                    {/* Mobile: "+ Add" | Tablet/Desktop: "+ Add Transaction" */}
                    <MonthPicker
                        class="w-auto shrink-0"
                        value={yearMonth()}
                        onChange={(ym) => {
                            setFetch(true);
                            setYearMonth(ym);
                        }}
                    />

                </div>

                <div class="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 mb-4">

                    {/* Filter By Income/Expense */}

                    <div class="grid grid-cols-2 lg:grid-cols-3  w-full lg:w-200 lg:min-w-120 order-1 lg:order-2 gap-2">
                        {/* Type Filter */}
                        <div class="dropdown dropdown-start w-full">
                            <button
                                tabindex={0}
                                class="group bg-base-100 flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95"
                            >
                                <span class="truncate flex-1 text-center ml-2">
                                    {filter().type.charAt(0).toUpperCase() + filter().type.slice(1)}
                                </span>

                                <ChevronDown
                                    size={14}
                                    class="shrink-0 opacity-70 transition-transform duration-200"
                                />
                            </button>

                            <div tabindex={0} class="dropdown-content z-50 mt-2 w-48 rounded-xl border border-base-300 bg-theme-cs p-3 shadow-sm">
                                <div class="flex flex-col gap-3">
                                    <div class="max-h-48 space-y-1 overflow-y-auto pr-1">
                                        <For each={["all", "income", "expense"]}>
                                            {(type) => (
                                                <button
                                                    type="button"
                                                    class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"

                                                    classList={{
                                                        "bg-base-200 border border-base-content/8":
                                                            filter().type === type,
                                                        "hover:bg-base-content/5 border border-transparent":
                                                            filter().type !== type,
                                                    }}
                                                    onClick={() => {
                                                        setFilter({
                                                            category: "all",
                                                            type: type as "all" | "income" | "expense",
                                                        });
                                                        closeDropdown();
                                                    }}
                                                >
                                                    <span class="relative z-10">
                                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                                    </span>
                                                </button>
                                            )}
                                        </For>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div class="dropdown dropdown-end w-full">
                            <button
                                tabindex={0}
                                class="group flex h-10 w-full bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95"
                            >
                                <span class="truncate flex-1 text-center ml-2">
                                    {filter().category === "all"
                                        ? "All Categories"
                                        : filter().category === "NA"
                                            ? "Default Category"
                                            : xcategories().find((c) => c.uid === filter().category)?.cat_name ??
                                            "Unknown Category"}
                                </span>

                                <ChevronDown
                                    size={14}
                                    class="shrink-0 opacity-70 transition-transform duration-200"
                                />
                            </button>

                            <div
                                tabindex={0}
                                class="dropdown-content z-50 mt-2 w-62 rounded-xl border border-base-300 bg-theme-cs shadow-sm"
                            >
                                <div class="max-h-48 space-y-1 overflow-y-auto px-2 mx-1 my-2">
                                    <button
                                        type="button"
                                        class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                        classList={{
                                            "bg-base-200 border border-base-content/8":
                                                filter().category === "all",
                                            "hover:bg-base-content/5 border border-transparent":
                                                filter().category !== "all",
                                        }}
                                        onClick={() => {
                                            setFilter({
                                                ...filter(),
                                                category: "all",
                                            });
                                            closeDropdown();
                                        }}
                                    >
                                        <span class="relative z-10">All Categories</span>
                                    </button>

                                    <button
                                        type="button"
                                        class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                        classList={{
                                            "bg-base-200 border border-base-content/8":
                                                filter().category === "NA",
                                            "hover:bg-base-content/5 border border-transparent":
                                                filter().category !== "NA",
                                        }}
                                        onClick={() =>
                                            setFilter({
                                                ...filter(),
                                                category: "NA",
                                            })
                                        }
                                    >
                                        <span class="relative z-10">Default Category</span>
                                    </button>

                                    <For each={xcategories()}>
                                        {(cat) => (
                                            <button
                                                type="button"
                                                class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                                classList={{
                                                    "bg-base-200 border border-base-content/8":
                                                        filter().category === cat.uid,
                                                    "hover:bg-base-content/5 border border-transparent":
                                                        filter().category !== cat.uid,
                                                }}



                                                onClick={() => {
                                                    closeDropdown();
                                                    setFilter({
                                                        ...filter(),
                                                        category: cat.uid,
                                                    })
                                                }
                                                }
                                            >
                                                <span class="relative z-10">{cat.cat_name}</span>
                                            </button>
                                        )}
                                    </For>
                                </div>
                            </div>
                        </div>

                        <button class="hidden w-full flex-row lg:flex h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200"
                            onClick={() => setShowAddTransactionModal(true)}
                        >
                            <Plus size={16} />
                            <span class="">Add</span>
                        </button>
                    </div>
                    <div class="flex items-center justify-start rounded-full h-10 w-full order-2 lg:order-1 gap-2">
                        <div class="flex flex-row lg:gap-1 gap-2 w-full lg:w-auto">
                            <span class="input border border-base-content/8 w-full lg:w-sm outline-none rounded-full shadow-none">
                                <Search class="h-5 w-5" />
                                <input type="text" placeholder="Search" class="grow" value={search()}
                                    onInput={(e) => setSearch(e.currentTarget.value)} />
                                <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                            </span>
                        </div>
                        <button class="flex flex-row lg:hidden h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200"
                            onClick={() => setShowAddTransactionModal(true)}
                        >
                            <Plus size={16} />
                            <span class="hidden sm:inline">Add Transaction</span>
                            <span class="sm:hidden">Add</span>
                        </button>
                    </div>

                </div>

                <Show when={expenseState() === "FETCHING"}>
                    <div class="flex items-center justify-center py-20 px-4 text-center bg-theme-cs-content rounded-2xl border border-dashed border-base-content/5 mt-6">
                        <div class="bg-gray-50 p-4 rounded-full mb-4">
                            <Grid2x2Plus size={32} class="text-gray-400" />
                        </div>
                        <h3 class="text-lg font-semibold text-gray-900 mb-1">Fetching transactions...</h3>
                        <p class="text-gray-500 max-w-sm mb-6">Please wait while we retrieve your transaction data.</p>
                    </div>
                </Show>

                <Show when={expenseState() === "FETCHED"}>

                    <div class="w-full">
                        <WindowVirtualizer arr={xz()} columnCount={layout()} cardHeight={180} gap={12} PT={0}>
                            {(transaction) => (
                                <TransactionCard
                                    uid={transaction.uid}
                                    type={transaction.type}
                                    title={transaction.title}
                                    amount={transaction.amount}
                                    date={transaction.date}
                                    category={
                                        transaction.category_id === "NA"
                                            ? "Default Category"
                                            : xcategories().find((c) => String(c.uid) === transaction.category_id)?.cat_name ??
                                            transaction.category
                                    }
                                    onEdit={() => {
                                        setShowEditTransactionModal({
                                            uid: transaction.uid,
                                            show: true
                                        });
                                    }}
                                    onDelete={() => {
                                        setShowDeleteModal({
                                            uid: transaction.uid,
                                            show: true
                                        });
                                    }}
                                />
                            )}
                        </WindowVirtualizer>
                    </div>


                    <Show when={xz().length === 0}>
                        <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                            <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                                <ArrowUpDown class="w-8 h-8 text-base-content/50" />
                            </div>

                            <h3 class="text-lg font-semibold text-base-content">
                                No Transactions Found
                            </h3>

                            <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                                There are currently no transactions to display.
                                New transactions will appear here automatically.
                            </p>
                        </div>
                    </Show>
                </Show>

                <Show when={expenseState() === "ERROR"}>
                    <div class="flex flex-col items-center justify-center py-20 px-4 text-center bg-theme-cs-content rounded-2xl border border-dashed border-base-content/5 mt-6">
                        <div class="bg-gray-50 p-4 rounded-full mb-4">
                            <Grid2x2Plus size={32} class="text-gray-400" />
                        </div>
                        <h3 class="text-lg font-semibold text-gray-900 mb-1">Error fetching transactions</h3>
                        <p class="text-gray-500 max-w-sm mb-6">There was an error retrieving your transaction data. Please try again later.</p>
                    </div>
                </Show>

            </div>

        </>

    );
};

export default Transactions;