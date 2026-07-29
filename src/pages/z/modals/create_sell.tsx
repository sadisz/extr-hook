import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, For, Show } from "solid-js";
import { ChevronDown, TriangleAlert, X } from "lucide-solid";
import CustomerPicker from "../../../components/CustomerPicker";
import axios from "axios";
import { useHook } from "../../../context/HookProvider";

const CreateSell = (props: {

    acc_nm: string;
    acc_email: string;
    accid: string;
    price?: string;
    full: boolean;
    shared: boolean;
    pro: boolean;
    maxProfile?: number;
    stock_id: string;

    showCreateSell: () => boolean;
    setShowCreateSell: (show: boolean) => void;
    onSuccess: (sells_data: any, sells_type: string, stock_id: string) => void
}) => {
    const [loading, setLoading] = createSignal(0);
    const [errorMessage, setErrorMessage] = createSignal("");

    const tabs = ["Full", "Shared"];
    const platforms = ["WhatsApp", "Telegram", "Instagram", "Facebook", "Website", "Others"];

    const [platform, setPlatform] = createSignal(platforms[0]);


    const [catTab, setCatTab] = createSignal("Full");
    const [customerPicker, setCustomerPicker] = createSignal(false);
    const [customer, setCustomer] = createSignal("");
    const [customerToken, setCustomerToken] = createSignal("");

    const [price, setPrice] = createSignal("");
    const [duration, setDuration] = createSignal("30");

    const [addTransaction, setAddTransaction] = createSignal(true);

    const [priceINP, setPriceINP] = createSignal(false);
    const [durationINP, setDurationINP] = createSignal(false);


    const resetModal = () => {
        setTimeout(() => {
            setCustomerPicker(false);
            setCustomer("");
            setCustomerToken("");
            setPlatform(platforms[0]);
            setCatTab("Full");
            setPrice("");
            setDuration("30");
            setAddTransaction(true);
            setLoading(0);
            setErrorMessage("");
            setPriceINP(false);
            setDurationINP(false);
        }, 260);
    };

    createEffect(() => {
        if (!props.showCreateSell()) return;
        props.full ? setCatTab("Full") : props.shared ? setCatTab("Shared") : setCatTab("Pro");
        setPrice(props.price ?? "");
    })

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    const { setTransactionData } = useHook();



    const addStock = async () => {
        if (!props.showCreateSell()) return;

        let hasError = false;

        if (price().trim() === "") {
            setPriceINP(true);
            hasError = true;
        }

        if (duration().trim() === "") {
            setDurationINP(true);
            hasError = true;
        }

        if (hasError) return;

        setLoading(1);

        let sell_url = "/api/prod.php?k=" + (catTab() === "Full" ? "newsells" : catTab() === "Shared" ? "newshared" : "newsells");

        try {
            const response = await axios.post(sell_url, {
                stockid: props.stock_id,
                accid: props.accid,
                price: price(),
                duration: Number(duration()),
                platform: platform(),
                customer_token: customerToken(),
                add_transaction: addTransaction(),
                selltype: catTab()
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                props.onSuccess(response.data.sell_data, catTab(), props.stock_id);
                if (addTransaction()) {
                    setTransactionData(prev => [
                        {
                            uid: response.data.expense_id,
                            title: response.data.product_name + " " + catTab() + " Sell",
                            amount: price(),
                            type: "income",
                            category: "Default Category",
                            category_id: "NA",
                            currency: "BDT",
                            date: new Date().toISOString().split("T")[0],
                        },
                        ...prev
                    ]);
                }
                props.setShowCreateSell(false);
                resetModal();

            } else {
                setErrorMessage(response.data.error || "An error occurred while adding the account.");
                setLoading(2);
            }
        } catch (err: any) {
            setErrorMessage("An error occurred while adding the account.".concat(err.message ? ` Error: ${err.message}` : ""));
            setLoading(2);
        }
    };


    return (
        <ModalContainer
            isOpen={props.showCreateSell()}
            onClose={() => props.setShowCreateSell(false)}
        >
            <Show when={!customerPicker()}

                fallback={
                    <div class="p-4">
                        {/* Title Section*/}
                        <div class="flex items-center justify-between pb-1 mb-1">
                            <span class="text-lg font-semibold">Customer Picker</span>

                            <button class="btn shadow-none border-0 btn-circle btn-sm"
                                onClick={() => {
                                    setCustomerPicker(false);
                                }}
                                disabled={loading() === 1}

                            >
                                <X class="w-5 h-5" />
                            </button>
                        </div>
                        <CustomerPicker
                            onPick={(token, name, platform) => {
                                setCustomer(name);
                                setCustomerToken(token);
                                setPlatform(platform);
                                setCustomerPicker(false);
                            }}
                        />
                    </div>
                }
            >


                <div class="p-4">
                    {/* Title Section*/}
                    <div class="flex items-center justify-between pb-1">
                        <span class="text-lg font-semibold">Create Sell</span>

                        <button class="btn shadow-none border-0 btn-circle btn-sm"
                            onClick={() => {
                                props.setShowCreateSell(false);
                                resetModal();
                            }}
                            disabled={loading() === 1}

                        >
                            <X class="w-5 h-5" />
                        </button>
                    </div>

                    <Show when={loading() === 0}>
                        {/* Content Form */}
                        <div>

                            <Show when={props.full && props.shared}>

                                <div
                                    role="tablist"
                                    class="tabs rounded-full tabs-box tabs-sm flex justify-between mt-3"
                                >
                                    <For each={tabs}>
                                        {(tab) => (
                                            <span
                                                role="tab"
                                                class={`tab rounded-full font-semibold flex-1 ${catTab() === tab ? "tab-active shadow-xs" : ""}`}
                                                onClick={() => setCatTab(tab)}
                                            >
                                                {tab}
                                            </span>
                                        )}
                                    </For>


                                </div>
                            </Show>

                            <div class="grid grid-cols-[auto_1fr] items-center gap-3 my-3 border border-base-content/5 p-2.5 rounded-box">
                                <div class="avatar avatar-placeholder h-12 w-12">
                                    <div class="bg-lime-400/20 w-24 rounded-full">
                                        <span class="text-2xl">{props.acc_nm.charAt(0).toUpperCase()}</span>
                                    </div>
                                </div>

                                <div class="min-w-0">
                                    <div class="flex items-center justify-between">
                                        <span class="card-title font-satoshi-medium text-base font-medium truncate block">
                                            {props.acc_nm}
                                        </span>
                                    </div>

                                    <div>
                                        <span class="text-sm text-base-content/70 font-satoshi-medium font-medium">
                                            {props.acc_email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Show when={catTab() === "Shared"}>

                                <div class="flex flex-col">
                                    <span class="text-sm font-satoshi-medium font-medium">
                                        Total Slots
                                    </span>

                                    <div class="border border-base-content/10 rounded-full bg-base-100 flex items-center justify-center w-full px-3 py-2.5 mt-1 text-sm cursor-pointer select-none focus:outline-none focus:ring-1 focus:ring-base-300 hover:ring-1 hover:ring-base-300">

                                        <div class="flex items-center justify-center w-full">
                                            <div class="avatar avatar-placeholder">
                                                <div class="size-12 rounded-full bg-lime-400/20">
                                                    <span class="text-2xl">{props.maxProfile}</span>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>

                            </Show>

                            <Show when={catTab() === "Full" || catTab() === "Pro"}>

                                <div class="space-y-2 mt-2">

                                    <div>
                                        <span class="text-sm font-medium">
                                            Assign Customer
                                        </span>

                                        <div
                                            onClick={() => setCustomerPicker(true)}
                                            class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm cursor-pointer select-none focus:outline-none focus:ring-1 focus:ring-base-300 hover:ring-1 hover:ring-base-300"
                                        >
                                            {customer() || "Select a customer"}
                                        </div>
                                    </div>

                                    <div>
                                        <span class="text-sm font-medium">
                                            Platform
                                        </span>

                                        <div class="dropdown w-full">
                                            <div
                                                tabIndex={0}
                                                role="button"
                                                class="border border-base-content/10 rounded-full bg-base-100 relative flex items-center w-full px-3 py-2.5 mt-1 text-sm cursor-pointer focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1"
                                            >
                                                <div class="truncate">
                                                    {platform()}
                                                </div>

                                                <div class="flex-1" />

                                                <ChevronDown class="w-4 h-4 shrink-0" />
                                            </div>

                                            <ul
                                                tabIndex={-1}
                                                class="dropdown-content menu bg-base-100 rounded-box z-10 mt-1 w-full max-h-48 shadow-sm border border-base-content/5 p-1"
                                            >
                                                <div class="overflow-y-auto overflow-x-hidden overscroll-contain space-y-0.5">
                                                    <For each={platforms}>
                                                        {(p) => (
                                                            <li>
                                                                <div
                                                                    onClick={() => {
                                                                        setPlatform(p);
                                                                        closeDropdown();
                                                                    }}
                                                                    class="truncate"
                                                                    classList={{
                                                                        "menu-active font-semibold": platform() === p,
                                                                    }}
                                                                >
                                                                    {p}
                                                                </div>
                                                            </li>
                                                        )}
                                                    </For>
                                                </div>
                                            </ul>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-2 gap-2">
                                        <div>
                                            <span class="text-sm font-medium">
                                                Price *
                                            </span>
                                            <input
                                                type="text"
                                                inputmode="numeric"
                                                value={price()}
                                                onChange={(e) => {
                                                    setPrice(e.currentTarget.value);
                                                }}
                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    target.value.length > 0 && setPriceINP(false);
                                                }}
                                                class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"
                                                classList={{
                                                    "bg-red-300/10": priceINP(),
                                                }}
                                                placeholder="e.g. 999"
                                            />
                                        </div>

                                        <div>
                                            <span class="text-sm font-medium">
                                                Duration *
                                            </span>
                                            <input
                                                type="text"
                                                inputmode="numeric"
                                                pattern="[0-9]*"
                                                value={duration()}
                                                onChange={(e) => {
                                                    setDuration(e.currentTarget.value);
                                                }}
                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    target.value.length > 0 && setDurationINP(false);

                                                }}
                                                class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"
                                                classList={{
                                                    "bg-red-300/10": durationINP(),
                                                }}
                                                placeholder="e.g. 30"
                                            />
                                        </div>
                                    </div>

                                    <label class="flex mt-1 items-center justify-between w-full border border-base-content/10 rounded-full bg-base-100 px-3 py-2.5 text-sm font-medium">
                                        <span>Add Transaction</span>

                                        <input
                                            type="checkbox"
                                            checked={addTransaction()}
                                            onInput={(e) => setAddTransaction(e.currentTarget.checked)}
                                            class="toggle border-2 border-base-content/60 bg-base-100 checked:border-accent-content/50 checked:bg-accent checked:text-accent-content/50"
                                        />
                                    </label>
                                </div>

                            </Show>


                        </div>

                        {/* Footer Buttons */}
                        <div class="flex justify-end mt-2 gap-1.5 pt-1">
                            <button
                                class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                onClick={() => {
                                    resetModal();
                                    props.setShowCreateSell(false);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                disabled={!props.showCreateSell()}
                                onClick={() => addStock()}
                            >
                                Create
                            </button>
                        </div>
                    </Show>

                    <Show when={loading() === 1}>
                        <div class="flex flex-col items-center justify-center p-4 my-4">
                            <span class="loading loading-spinner loading-xl"></span>
                            <span class="mt-4 text-md font-medium">
                                Creating Sell...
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
                            <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                onClick={() => { setLoading(0); }}
                            >
                                Try Again
                            </button>
                        </div>
                    </Show>

                </div>
            </Show>
        </ModalContainer>
    );
};

export default CreateSell;