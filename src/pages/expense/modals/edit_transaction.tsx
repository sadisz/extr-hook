import axios from "axios";
import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createMemo, createSignal, For, on, Show } from "solid-js";
import { ChevronDown, TriangleAlert, X } from "lucide-solid";
import { useHook } from "../../../context/HookProvider";


type ErrorStateADDTransaction = {
    title: boolean;
    defaultAmount: boolean;
};

type props = {
    data: () => {
        id: number;
        title: string;
        amount: string;
        type: string;
        date: string;
        category: string;
        category_id: string;
    };
    showEditTransactionModal: () => boolean;
    setShowEditTransactionModal: (show: boolean) => void;
    onSuccess: (transaction: any) => void;
};

const EditTransaction = (props: props) => {

    const { expenseCategories } = useHook();

    const [loading, setLoading] = createSignal(0); // 0: idle, 1: loading, 2: error

    const [type, setType] = createSignal("income");
    const [title, setTitle] = createSignal("");
    const [defaultAmount, setDefaultAmount] = createSignal("");
    const [transactionDate, setTransactionDate] = createSignal(new Date().toISOString().split("T")[0]);
    const [addTransactionINPUTCHK, setaddTransactionINPUTCHK] = createSignal<Partial<ErrorStateADDTransaction>>({});
    const [errorMessage, setErrorMessage] = createSignal("");

    //const xcategories = () => hookData().expense_categories || [];

    const xcategories = createMemo(() =>
        (expenseCategories() ?? []).filter(x =>
            type() === "income"
                ? x.cat_type === "income"
                : x.cat_type === "expense"
        )
    );

    createEffect(() => {
        if (!transactionDate()) {
            setTransactionDate(new Date().toISOString().split("T")[0]);
        }
    });

    const [category, setCategory] = createSignal("Default Category");
    const [categoryID, setCategoryID] = createSignal("NA");
    const [rCategory, setRCategory] = createSignal({ type: "income", name: "Default Category", id: "NA" });

    const hideElement = () => {
        (document.activeElement as HTMLElement | null)?.blur();
    };

    createEffect(
        on([category, categoryID], ([category, categoryID]) => {
            if (type() === rCategory().type) {
                setRCategory({ type: type(), name: category, id: categoryID });
            }
        }, { defer: true })
    );


    createEffect(() => {
        if (type() !== props.data().type && props.showEditTransactionModal()) {
            setCategory("Default Category");
            setCategoryID("NA");
        }else if (type() === props.data().type && props.showEditTransactionModal()) {
            setCategory(rCategory().name);
            setCategoryID(String(rCategory().id));
        }
    });


    createEffect(() => {
        if (props.showEditTransactionModal()) {
            setType(props.data().type);
            setTitle(props.data().title);
            setDefaultAmount(props.data().amount.toString());
            setTransactionDate(props.data().date);
            setCategory(props.data().category);
            setCategoryID(String(props.data().category_id));
            setRCategory({ type: props.data().type, name: props.data().category, id: String(props.data().category_id) });
        }
    });


    const resetForm = () => {
        setTimeout(() => {
            setType("income");
            setTitle("");
            setDefaultAmount("");
            setTransactionDate(new Date().toISOString().split("T")[0]);
            setaddTransactionINPUTCHK({});
            setCategory("Default Category");
            setCategoryID("NA");
            setErrorMessage("");
            setLoading(0);
        }, 260);
    }

    const addTransaction = async () => {

        if (!props.showEditTransactionModal()) return;

        const ve: Partial<ErrorStateADDTransaction> = {};
        if (!title().trim()) {
            ve.title = true;
        }
        if (!defaultAmount().trim()) {
            ve.defaultAmount = true;
        }


        if (Object.keys(ve).length > 0) {
            setaddTransactionINPUTCHK(prev => ({ ...prev, ...ve }));
            return;
        }

        setLoading(1);

        await axios.post('/api/expense.php?k=edit-transaction',
            {
                uid: props.data().id,
                title: title(),
                defaultAmount: Number(defaultAmount()),
                category: category(),
                category_id: categoryID(),
                transactionDate: transactionDate(),
                type: type()

            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    const nTransaction = { uid: props.data().id, title: title(), amount: Number(defaultAmount()), category: category(), category_id: categoryID(), date: transactionDate(), type: type() };
                    props.onSuccess(nTransaction);
                    props.setShowEditTransactionModal(false);
                    resetForm();
                } else {
                    setErrorMessage(response.data.error || "An error occurred while adding the transaction.");
                    setLoading(2);
                }
            })
            .catch((err) => {
                setErrorMessage("An error occurred while adding the transaction.".concat(err.message ? ` Error: ${err.message}` : ""));
                setLoading(2);
            });

    }

    return (
        <ModalContainer
            isOpen={props.showEditTransactionModal()}
            onClose={() => props.setShowEditTransactionModal(false)}
        >
            <div class="p-4">

                {/* Title Section*/}
                <div class="flex items-center justify-between px-0">
                    <span class="text-lg font-semibold">Edit Transaction</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setShowEditTransactionModal(false);
                            resetForm();
                        }}

                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={loading() === 0} >

                    {/* Content */}
                    <div>
                        <div
                            role="tablist"
                            class="tabs rounded-full tabs-box tabs-sm flex justify-between mt-3"
                        >
                            <span
                                role="tab"
                                class={`tab rounded-full font-satoshi font-semibold flex-1 ${type() === "income" ? "tab-active shadow-xs" : ""
                                    }`}
                                onClick={() => setType("income")}
                            >
                                Income
                            </span>
                            <span
                                role="tab"
                                class={`tab rounded-full font-satoshi font-semibold flex-1 ${type() === "expense" ? "tab-active shadow-xs" : ""
                                    }`}
                                onClick={() => setType("expense")}
                            >
                                Expense
                            </span>
                        </div>

                        <div class="space-y-2 mt-2">
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Title
                                </span>
                                <input
                                    value={title()}
                                    onChange={(e) => {
                                        setTitle(e.target.value);
                                    }}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setaddTransactionINPUTCHK(prev => ({ ...prev, title: false }));
                                        }
                                    }}
                                    type="text"
                                    maxLength={28}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${addTransactionINPUTCHK().title ? "bg-red-300/10" : "bg-base-100"}`}
                                    placeholder="e.g Rent, Groceries"
                                />
                            </div>
                            <div>
                                <span class="text-sm font-medium">
                                    Default Amount
                                </span>
                                <input
                                    value={defaultAmount()}
                                    disabled={!props.showEditTransactionModal()}
                                    onChange={(e) => {
                                        setDefaultAmount(String(e.target.value));
                                    }}
                                    type="text"
                                    onInput={(e) => {
                                        const target = e.target as HTMLInputElement;
                                        target.value = target.value.replace(/\D/g, "");
                                        if (target.value.length > 10) {
                                            target.value = target.value.slice(0, 10);
                                        }
                                        if (e.currentTarget.value.length > 0) {
                                            setaddTransactionINPUTCHK(prev => ({ ...prev, defaultAmount: false }));
                                        }
                                    }}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`}
                                    classList={{ "bg-red-300/10": addTransactionINPUTCHK().defaultAmount }}
                                    placeholder="e.g 499"
                                />
                            </div>
                            <div>
                                <span class="text-sm font-medium">
                                    Category
                                </span>
                                <div class="dropdown dropdown-bottom w-full flex items-center">
                                    <div tabIndex={0} role="button" class={`flex items-center border border-base-content/10 rounded-full bg-base-100 relative w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`} >
                                        {category()}
                                        <div class="flex-1"></div>
                                        <ChevronDown class="w-4 h-4" />
                                    </div>
                                    <ul tabIndex={-1} class="dropdown-content menu bg-base-100  rounded-2xl z-1 mt-1 w-full max-h-48  pl-2 pr-0.5 shadow-sm">
                                        <div class='overflow-y-auto overflow-x-hidden overscroll-contain pr-1.5 space-y-0.5 pb-0.5 pt-0.5'>
                                            <li><span onClick={() => { setCategory("Default Category"); hideElement(); setCategoryID("NA"); }} class={`truncate block rounded-full ${categoryID() === "NA" ? "menu-active font-satoshi font-semibold" : ""}`}>Default Category</span></li>
                                            <For each={xcategories()}>
                                                {(category) => (
                                                    <li>
                                                        <span onClick={() => { setCategory(category.cat_name); hideElement(); setCategoryID(String(category.uid)); }} class={`truncate block rounded-full ${categoryID() === String(category.uid) ? "menu-active font-satoshi font-semibold" : ""}`}>{category.cat_name} ({category.cat_amount}) </span>
                                                    </li>
                                                )}
                                            </For>
                                        </div>
                                    </ul>
                                </div>
                            </div>
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Date
                                </span>
                                <input
                                    value={transactionDate()}
                                    onChange={(e) => {
                                        setTransactionDate(e.target.value);
                                    }}
                                    type="date"
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:z-1 sm:text-sm`}
                                />
                            </div>
                        </div>

                        <div class="flex justify-end mt-4 gap-1.5">
                            <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => {
                                props.setShowEditTransactionModal(false);
                                resetForm();
                            }}>
                                Cancel
                            </button>
                            <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => addTransaction()} disabled={!props.showEditTransactionModal()}>
                                Save
                            </button>
                        </div>
                    </div>
                </Show>

                {/* Loading */}
                <Show when={loading() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Creating Transaction...
                        </span>
                    </div>
                </Show>
                <Show when={loading() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {errorMessage() || "An error occurred while creating the transaction."}
                            </span>

                        </div>
                        <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" >
                            Try Again
                        </button>
                    </div>
                </Show>

            </div>
        </ModalContainer>)
}

export default EditTransaction;