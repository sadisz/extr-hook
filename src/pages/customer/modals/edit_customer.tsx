import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, For, Show } from "solid-js";
import { ChevronDown, RefreshCw, TriangleAlert, X } from "lucide-solid";
import axios from "axios";


type ErrorStateADDCustomer = {
    customer_name: boolean;
    customer_contact: boolean;
    customer_token: boolean;
};

type props = {
    data: () => {
        uid: string;
        name: string;
        contact: string;
        platform: string;
        token: string;
        note: string;
    };
    showEditCustomerModal: () => boolean;
    setEditCustomerModal: (show: boolean) => void;
    onSuccess: (transaction: any) => void
}

const EditCustomer = (props: props) => {

    const [state, setState] = createSignal(0);
    const [errorMessage, setErrorMessage] = createSignal("");


    const [customerName, setCustomerName] = createSignal("");
    const [customerContact, setCustomerContact] = createSignal("");
    const [customerPlatform, setCustomerPlatform] = createSignal("WhatsApp");
    const [customerToken, setCustomerToken] = createSignal("");
    const [customerNote, setCustomerNote] = createSignal("");

    const [customerINPUTCHK, setCustomerINPUTCHK] = createSignal<Partial<ErrorStateADDCustomer>>({});

    const platforms = ["WhatsApp", "Telegram", "Facebook", "Website", "Others"];

    const hideElement = () => {
        (document.activeElement as HTMLElement | null)?.blur();
    };

    createEffect(() => {
        if (props.showEditCustomerModal()) {
            setCustomerName(props.data().name);
            setCustomerContact(props.data().contact);
            setCustomerPlatform(props.data().platform);
            setCustomerToken(props.data().token);
            setCustomerNote(props.data().note);
        }
    });

    const resetCustomerForm = () => {
        setTimeout(() => {
            setCustomerName("");
            setCustomerContact("");
            setCustomerPlatform("WhatsApp");
            setCustomerToken("");
            setCustomerINPUTCHK({});
            setCustomerNote("");
            setState(0);
            setErrorMessage("");
        }, 260);
    }

    const addCustomer = async () => {

        if (!props.showEditCustomerModal()) return;

        const ve: Partial<ErrorStateADDCustomer> = {};
        if (!customerName().trim()) {
            ve.customer_name = true;
        }
        if (!customerContact().trim()) {
            ve.customer_contact = true;
        }
        if (!customerToken().trim()) {
            ve.customer_token = true;
        }

        if (Object.keys(ve).length > 0) {
            setCustomerINPUTCHK(prev => ({ ...prev, ...ve }));
            return;
        }

        setState(1);

        await axios.post('/api/customer.php?k=edit-customer',
            {
                uid: props.data().uid,
                name: customerName().trim(),
                contact: customerContact().trim(),
                platform: customerPlatform().trim(),
                token: customerToken().trim(),
                note: customerNote().trim()

            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    props.onSuccess(
                        {
                            uid: props.data().uid,
                            name: customerName().trim(),
                            contact: customerContact().trim(),
                            platform: customerPlatform().trim(),
                            token: customerToken().trim(),
                            note: customerNote().trim()
                        }

                    );
                    props.setEditCustomerModal(false);
                    resetCustomerForm();
                } else {
                    setErrorMessage(response.data.error || "An error occurred while adding the customer.");
                    setState(2);
                }
            })
            .catch((err) => {
                setErrorMessage("An error occurred while adding the customer.".concat(err.message ? ` Error: ${err.message}` : ""));
                setState(2);
            });

    }


    return (
        <ModalContainer
            isOpen={props.showEditCustomerModal()}
            onClose={() => props.setEditCustomerModal(false)}
        >
            <div class="p-4">

                {/* Title Section*/}
                <div class="flex items-center justify-between px-0">
                    <span class="text-lg font-semibold">Edit Customer</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            resetCustomerForm();
                            props.setEditCustomerModal(false);
                        }}

                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={state() === 0} >

                    <div>
                        <div class="space-y-2 mt-2">
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Customer Name
                                </span>
                                <input
                                    value={customerName()}
                                    onChange={(e) => {
                                        setCustomerName(e.target.value);
                                    }}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setCustomerINPUTCHK(prev => ({ ...prev, customer_name: false }));
                                        }
                                    }}
                                    type="text"
                                    maxLength={28}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${customerINPUTCHK().customer_name ? "bg-red-300/10" : "bg-base-100"}`}
                                    placeholder="Enter customer name"
                                />
                            </div>
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Customer Contact
                                </span>
                                <input
                                    value={customerContact()}
                                    onChange={(e) => {
                                        setCustomerContact(e.target.value);
                                    }}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setCustomerINPUTCHK(prev => ({ ...prev, customer_contact: false }));
                                        }
                                    }}
                                    type="text"
                                    maxLength={28}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${customerINPUTCHK().customer_contact ? "bg-red-300/10" : "bg-base-100"}`}
                                    placeholder="Enter customer contact"
                                />
                            </div>

                            <div>
                                <span class="text-sm font-medium">
                                    Platform
                                </span>
                                <div class="dropdown dropdown-bottom w-full flex items-center">
                                    <div tabIndex={0} role="button" class={`flex items-center border border-base-content/10 rounded-full bg-base-100 relative w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`} >
                                        {customerPlatform()}
                                        <div class="flex-1"></div>
                                        <ChevronDown class="w-4 h-4" />
                                    </div>
                                    <ul tabIndex={-1} class="dropdown-content menu bg-base-100  rounded-2xl mt-1 w-full max-h-48  pl-2 pr-0.5 shadow-sm z-2">
                                        <div class='overflow-y-auto overflow-x-hidden overscroll-contain pr-1.5 space-y-0.5 pb-0.5 pt-0.5'>
                                            <For each={platforms}>
                                                {(platform) => (
                                                    <li>
                                                        <span
                                                            onClick={() => {
                                                                setCustomerPlatform(platform);
                                                                hideElement();
                                                            }}
                                                            class={`truncate block rounded-full ${customerPlatform() === platform ? "menu-active font-satoshi font-semibold" : ""}`}>{platform}</span>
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
                                    Token
                                </span>
                                <div class="relative">
                                    <input
                                        value={customerToken()}
                                        onChange={(e) => {
                                            setCustomerToken(e.target.value);
                                        }}
                                        onInput={(e) => {
                                            if (e.currentTarget.value.length > 0) {
                                                setCustomerINPUTCHK(prev => ({ ...prev, customer_token: false }));
                                            }
                                        }}
                                        type="text"
                                        maxLength={64}
                                        class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full pl-3 pr-10 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${customerINPUTCHK().customer_token ? "bg-red-300/10" : "bg-base-100"}`}
                                        placeholder="Customer access token"
                                    />
                                    <div
                                        class="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center z-1"
                                        onMouseDown={(e) => {
                                            // Stops the input from focusing if they click the empty space around the button
                                            e.preventDefault();
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                        }}
                                    >
                                        <button
                                            type="button"
                                            class="absolute p-2 z-1 right-1 top-1/2 -translate-y-1/2 text-xs md:text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full shadow-xs transition-all duration-150 active:scale-96 active:shadow-none"
                                            onClick={() => {
                                                setCustomerToken("" + crypto.randomUUID());
                                            }}
                                        >
                                            <span><RefreshCw class="w-4 h-4" /></span>
                                        </button>
                                    </div>

                                </div>
                            </div>
                            <div>
                                <span class="text-sm font-satoshi-medium font-medium" >
                                    Note
                                </span>

                                <textarea value={customerNote()}
                                    onChange={(e) => {
                                        setCustomerNote(e.target.value);
                                    }}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setCustomerINPUTCHK(prev => ({ ...prev, customer_note: false }));
                                        }
                                    }}
                                    maxLength={72} class="border resize-none border-base-content/10 rounded-2xl bg-base-100 relative block w-full pl-3 pr-10 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm base-100" placeholder="Customer Extra Note..." />

                            </div>
                        </div>

                        <div class="flex justify-end mt-4 gap-1.5">
                            <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => {
                                resetCustomerForm();
                                props.setEditCustomerModal(false);
                            }}>
                                Cancel
                            </button>
                            <button

                                class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                onClick={() => addCustomer()} disabled={!props.showEditCustomerModal()}>
                                Create
                            </button>
                        </div>
                    </div>
                </Show>

                {/* Loading */}
                <Show when={state() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Creating Customer...
                        </span>
                    </div>
                </Show>
                <Show when={state() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {errorMessage() || "An error occurred while creating the customer."}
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

export default EditCustomer;