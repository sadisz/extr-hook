import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, For, Show } from "solid-js";
import { ChevronDown, TriangleAlert, X } from "lucide-solid";
import CustomerPicker from "../../../components/CustomerPicker";
import axios from "axios";
import { useHook } from "../../../context/HookProvider";

const EditSell = (props: {
    id: string;
    cs_token: string;
    platform: string;
    price: string;
    reg_date: string;
    exp_date: string;
    type: string;
    showEditSell: () => boolean;
    setShowEditSell: (show: boolean) => void;
    onSuccess: (sells_data: any, stock_id: string) => void

}) => {
    const [loading, setLoading] = createSignal(0);
    const [errorMessage, setErrorMessage] = createSignal("");
    const { customerData } = useHook();

    const platforms = ["WhatsApp", "Telegram", "Instagram", "Facebook", "Website", "Others"];
    const cs = () => customerData().find((c: any) => c.uid === Number(props.cs_token));

    const [platform, setPlatform] = createSignal(platforms[0]);

    const [customerPicker, setCustomerPicker] = createSignal(false);
    const [customer, setCustomer] = createSignal("");
    const [customerToken, setCustomerToken] = createSignal("");

    const [price, setPrice] = createSignal("");
    const [duration, setDuration] = createSignal("30");

    const [addTransaction, setAddTransaction] = createSignal(false);

    createEffect(() => {
        if (!props.showEditSell()) return;

        queueMicrotask(() => {
            setCustomer(cs()?.name ?? "None");
            setCustomerToken(props.cs_token);
            setPlatform(props.platform);
            setPrice(props.price);


            const duration = props.exp_date
                ? Math.max(
                    0,
                    Math.ceil(
                        (new Date(props.exp_date).getTime() - Date.now()) /
                        86400000
                    )
                )
                : 30;

            setDuration(duration.toString());
        });
    });


    const resetModal = () => {
        setTimeout(() => {
            setCustomerPicker(false);
            setCustomer("");
            setCustomerToken("");
            setPlatform(platforms[0]);
            setPrice("");
            setDuration("30");
            setAddTransaction(false);
            setLoading(0);
            setErrorMessage("");
        }, 260);
    };


    const { setTransactionData } = useHook();


    const addStock = async () => {
        if (!props.showEditSell()) return;

        setLoading(1);

        try {
            const response = await axios.post("/api/prod.php?k=editsells", {
                id: props.id,
                price: price(),
                duration: Number(duration()),
                platform: platform(),
                cs_token: customerToken(),
                add_transaction: addTransaction(),
                type: props.type
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                if (addTransaction()) {
                    setTransactionData(prev => [
                        {
                            uid: response.data.expense_id,
                            title: response.data.product_name + " " + props.type + " Sell",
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
                props.onSuccess(response.data.sell_data, props.id);
                props.setShowEditSell(false);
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
            isOpen={props.showEditSell()}
            onClose={() => props.setShowEditSell(false)}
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
                        <span class="text-lg font-semibold">Edit Sell</span>

                        <button class="btn shadow-none border-0 btn-circle btn-sm"
                            onClick={() => {
                                props.setShowEditSell(false);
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
                                                                onClick={() => setPlatform(p)}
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

                                            }}
                                            class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"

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

                                            }}
                                            class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"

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




                        </div>

                        {/* Footer Buttons */}
                        <div class="flex justify-end mt-2 gap-1.5 pt-1">
                            <button
                                class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                onClick={() => {
                                    resetModal();
                                    props.setShowEditSell(false);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                disabled={!props.showEditSell()}
                                onClick={() => addStock()}
                            >
                                Save
                            </button>
                        </div>
                    </Show>

                    <Show when={loading() === 1}>
                        <div class="flex flex-col items-center justify-center p-4 my-4">
                            <span class="loading loading-spinner loading-xl"></span>
                            <span class="mt-4 text-md font-medium">
                                Editing Sell...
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

export default EditSell;