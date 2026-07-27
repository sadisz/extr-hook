import axios from "axios";
import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, For, Show } from "solid-js";
import { ChevronDown, TriangleAlert, X } from "lucide-solid";
import { useHook } from "../../../context/HookProvider";

type ErrorStateAddStock = {
    email: boolean;
    password: boolean;
    nameOnAccount: boolean;
    createdCountry: boolean;
    accountCreatedDate: boolean;
    cardNumber: boolean;
    paymentDetails: boolean;
};
type StockData = {
    uid: number;
    email: string;
    pass: string;
    nm_on_acc: string;
    acc_country: string;
    phn_nb: string;
    acc_cr_date: string;
    status: string;
    pm: string;
    payment_details: string;
    next_pay_date: string | null;
    pr_req: number;
    req_by: string;
};

const EditStock = (props: {
    accid: string;
    showEditStock: () => boolean;
    setShowEditStock: (show: boolean) => void;
    onSuccess: (stock: any, stat: boolean) => void;
    data?: StockData;
}) => {
    const [loading, setLoading] = createSignal(0);

    const [email, setEmail] = createSignal("");
    const [password, setPassword] = createSignal("");
    const [nameOnAccount, setNameOnAccount] = createSignal("");
    const [createdCountry, setCreatedCountry] = createSignal("");
    const [phoneNumber, setPhoneNumber] = createSignal("");
    const [accountCreatedDate, setAccountCreatedDate] = createSignal(new Date().toISOString().split("T")[0]);

    const { productsData } = useHook();

    const isVipEnabled = (products: any[], accid: string) => {
        const product = products.find(p => p.sid === accid);
        if (!product) return false;

        const data = JSON.parse(product.data);
        return data.packages.find((pkg: { name: string; }) => pkg.name === "VIP")?.enabled ?? false;
    };

    const accountStatusOptions = ["Available", "Pre-Sell", "Sold", "Hold", "Cancelled"];
    const [accountStatus, setAccountStatus] = createSignal("Available");

    const [paymentMethodOptions, setPaymentMethodOptions] = createSignal(["Card", "Paypal", "3rd Party"]);

    const [paymentMethod, setPaymentMethod] = createSignal("Card");

    createEffect(() => {
        if (isVipEnabled(productsData(), props.accid)) {
            setPaymentMethodOptions(["Card", "Paypal", "3rd Party", "Extra"]);
        }
    })

    const [cardNumber, setCardNumber] = createSignal("");
    const [paymentDetails, setPaymentDetails] = createSignal("");

    const [nextPaymentDate, setNextPaymentDate] = createSignal("");

    const [formErrors, setFormErrors] = createSignal<Partial<ErrorStateAddStock>>({});
    const [errorMessage, setErrorMessage] = createSignal("");

    createEffect(() => {
        if (!accountCreatedDate()) {
            setAccountCreatedDate(new Date().toISOString().split("T")[0]);
        }
    });

    const hideElement = () => {
        (document.activeElement as HTMLElement | null)?.blur();
    };

    const validateEmail = (emailStr: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(emailStr);
    };

    const setCardValue = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
        const raw = e.currentTarget.value.replace(/\D/g, "");
        const formatted = (raw.match(/.{1,4}/g) ?? []).join(" ").slice(0, 19);
        setCardNumber(formatted);
    };

    createEffect(() => {
        if (!props.showEditStock() || !props.data) return;
        setEmail(props.data.email);
        setPassword(props.data.pass);
        setNameOnAccount(props.data.nm_on_acc);
        setCreatedCountry(props.data.acc_country);
        setPhoneNumber(props.data.phn_nb);
        setAccountCreatedDate(props.data.acc_cr_date);
        setAccountStatus(props.data.status);
        setPaymentMethod(props.data.pm);
        props.data.pm === "Card" ? setCardNumber(props.data.payment_details) : setPaymentDetails(props.data.payment_details);
        setNextPaymentDate(props.data.next_pay_date ?? "");
    });

    const resetForm = () => {
        setTimeout(() => {
            setEmail("");
            setPassword("");
            setNameOnAccount("");
            setCreatedCountry("");
            setPhoneNumber("");
            setAccountCreatedDate(new Date().toISOString().split("T")[0]);
            setAccountStatus("Available");
            setPaymentMethod("Card");
            setCardNumber("");
            setPaymentDetails("");
            setNextPaymentDate("");
            setFormErrors({});
            setErrorMessage("");
            setLoading(0);
        }, 600);
    };

    const addStock = async () => {
        if (!props.showEditStock()) return;

        const errors: Partial<ErrorStateAddStock> = {};

        // Strict Email Validation
        if (!email().trim() || !validateEmail(email())) {
            errors.email = true;
        }
        if (!password().trim()) {
            errors.password = true;
        }
        if (!nameOnAccount().trim()) {
            errors.nameOnAccount = true;
        }
        if (!createdCountry().trim()) {
            errors.createdCountry = true;
        }
        if (!accountCreatedDate().trim()) {
            errors.accountCreatedDate = true;
        }

        // Conditional Validation based on Payment Method
        if (paymentMethod() === "Card") {
            if (!cardNumber().trim()) errors.cardNumber = true;
        } else {
            if (!paymentDetails().trim()) errors.paymentDetails = true;
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setLoading(1);

        const stat = accountStatus() === "Available" || accountStatus() === "Pre-Sell";



        try {
            const response = await axios.post('/api/prod.php?k=edit-stock', {
                uid: props.data?.uid,
                email: email(),
                password: password(),
                nameOnAccount: nameOnAccount(),
                createdCountry: createdCountry(),
                phoneNumber: phoneNumber(),
                accountCreatedDate: accountCreatedDate(),
                accountStatus: accountStatus(),
                paymentMethod: paymentMethod(),
                paymentDetails: paymentMethod() === "Card" ? cardNumber() : paymentDetails(),
                nextPaymentDate: nextPaymentDate() || null,
                stat: stat
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                props.onSuccess(response.data.stock, stat);
                props.setShowEditStock(false);
                resetForm();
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
            isOpen={props.showEditStock()}
            onClose={() => props.setShowEditStock(false)}
        >
            <div class="p-4">
                {/* Title Section*/}
                <div class="flex items-center justify-between pb-1">
                    <span class="text-lg font-semibold">Edit Stock</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setShowEditStock(false);
                            resetForm();
                        }}
                        disabled={loading() === 1}

                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={loading() === 0}>
                    {/* Content Form */}
                    <div class="overflow-y-auto max-h-[70dvh] md:max-h-[55dvh] scrollbar-hide">

                        {/* Email * */}
                        <div>
                            <span class="text-sm font-medium">Email *</span>
                            <input
                                value={email()}
                                onChange={(e) => setEmail(e.target.value)}
                                onInput={(e) => {
                                    if (validateEmail(e.currentTarget.value)) {
                                        setFormErrors(prev => ({ ...prev, email: false }));
                                    }
                                }}
                                type="email"
                                class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().email ? "bg-red-300/10 " : "bg-base-100"}`}
                                placeholder="e.g. user@example.com"
                            />
                        </div>

                        {/* Password * */}
                        <div>
                            <span class="text-sm font-medium">Password *</span>
                            <input
                                value={password()}
                                onChange={(e) => setPassword(e.target.value)}
                                onInput={(e) => {
                                    if (e.currentTarget.value.length > 0) {
                                        setFormErrors(prev => ({ ...prev, password: false }));
                                    }
                                }}
                                type="text"
                                class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().password ? "bg-red-300/10 " : "bg-base-100"}`}
                                placeholder="Enter account password"
                            />
                        </div>

                        {/* Name on Account * */}
                        <div>
                            <span class="text-sm font-medium">Name on Account *</span>
                            <input
                                value={nameOnAccount()}
                                onChange={(e) => setNameOnAccount(e.target.value)}
                                onInput={(e) => {
                                    if (e.currentTarget.value.length > 0) {
                                        setFormErrors(prev => ({ ...prev, nameOnAccount: false }));
                                    }
                                }}
                                type="text"
                                class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().nameOnAccount ? "bg-red-300/10 " : "bg-base-100"}`}
                                placeholder="e.g. John Doe"
                            />
                        </div>

                        {/* Created Country * */}
                        <div>
                            <span class="text-sm font-medium">Created Country *</span>
                            <input
                                value={createdCountry()}
                                onChange={(e) => setCreatedCountry(e.target.value)}
                                onInput={(e) => {
                                    if (e.currentTarget.value.length > 0) {
                                        setFormErrors(prev => ({ ...prev, createdCountry: false }));
                                    }
                                }}
                                type="text"
                                class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().createdCountry ? "bg-red-300/10 " : "bg-base-100"}`}
                                placeholder="e.g. United States"
                            />
                        </div>

                        {/* Phone Number */}
                        <div>
                            <span class="text-sm font-medium">Phone Number</span>
                            <input
                                value={phoneNumber()}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                type="text"
                                class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"
                                placeholder="e.g. +1 234 567 8900"
                            />
                        </div>

                        {/* Account Created Date * */}
                        <div>
                            <span class="text-sm font-medium">Account Created Date *</span>
                            <input
                                value={accountCreatedDate()}
                                onChange={(e) => setAccountCreatedDate(e.target.value)}
                                type="date"
                                class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:z-1 sm:text-sm ${formErrors().accountCreatedDate ? "bg-red-300/10 " : "bg-base-100"}`}
                            />
                        </div>

                        {/* Account Status * and Payment Method * [Same Line] */}
                        <div class="grid grid-cols-2 gap-2 pt-1">
                            {/* Account Status Dropdown */}
                            <div>
                                <span class="text-sm font-medium">Account Status *</span>
                                <div class="dropdown dropdown-top w-full flex items-center">
                                    <div tabIndex={0} role="button" class="flex items-center border border-base-content/10 rounded-full bg-base-100 relative w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm">
                                        {accountStatus()}
                                        <div class="flex-1"></div>
                                        <ChevronDown class="w-4 h-4" />
                                    </div>
                                    <ul tabIndex={-1} class="dropdown-content menu bg-base-100 rounded-2xl z-10 mt-1 w-full max-h-48 pl-2 pr-0.5 shadow-md border border-base-content/5">
                                        <div class="overflow-y-auto overflow-x-hidden overscroll-contain pr-1.5 space-y-0.5 pb-0.5 pt-0.5">
                                            <For each={accountStatusOptions}>
                                                {(status) => (
                                                    <li>
                                                        <span
                                                            onClick={() => { setAccountStatus(status); hideElement(); }}
                                                            class={`truncate block rounded-full ${accountStatus() === status ? "menu-active font-satoshi font-semibold" : ""}`}
                                                        >
                                                            {status}
                                                        </span>
                                                    </li>
                                                )}
                                            </For>
                                        </div>
                                    </ul>
                                </div>
                            </div>

                            {/* Payment Method Dropdown */}
                            <div>
                                <span class="text-sm font-medium">Payment Method *</span>
                                <div class="dropdown dropdown-top w-full flex items-center">
                                    <div tabIndex={0} role="button" class="flex items-center border border-base-content/10 rounded-full bg-base-100 relative w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm">
                                        {paymentMethod()}
                                        <div class="flex-1"></div>
                                        <ChevronDown class="w-4 h-4" />
                                    </div>
                                    <ul tabIndex={-1} class="dropdown-content menu bg-base-100 rounded-2xl z-10 mt-1 w-full max-h-48 pl-2 pr-0.5 shadow-md border border-base-content/5">
                                        <div class="overflow-y-auto overflow-x-hidden overscroll-contain pr-1.5 space-y-0.5 pb-0.5 pt-0.5">
                                            <For each={paymentMethodOptions()}>
                                                {(method) => (
                                                    <li>
                                                        <span
                                                            onClick={() => { setPaymentMethod(method); hideElement(); }}
                                                            class={`truncate block rounded-full ${paymentMethod() === method ? "menu-active font-satoshi font-semibold" : ""}`}
                                                        >
                                                            {method}
                                                        </span>
                                                    </li>
                                                )}
                                            </For>
                                        </div>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Conditional Rendering: Card vs Other Payment Methods */}
                        <Show
                            when={paymentMethod() === "Card"}
                            fallback={
                                <div>
                                    <span class="text-sm font-medium">Payment Details *</span>
                                    <textarea
                                        value={paymentDetails()}
                                        onChange={(e) => setPaymentDetails(e.target.value)}
                                        onInput={(e) => {
                                            if (e.currentTarget.value.length > 0) {
                                                setFormErrors(prev => ({ ...prev, paymentDetails: false }));
                                            }
                                        }}
                                        rows={3}
                                        class={`border border-base-content/10 rounded-2xl bg-base-100 relative block w-full px-3 py-2 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().paymentDetails ? "bg-red-300/10 " : "bg-base-100"}`}
                                        placeholder="Enter Paypal email, 3rd party info, or extra payment notes..."
                                    />
                                </div>
                            }
                        >
                            <div>
                                <span class="text-sm font-medium">Card Number *</span>
                                <input
                                    value={cardNumber()}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={19}
                                    onKeyDown={(e) => {
                                        const allowedKeys = [
                                            "Backspace",
                                            "Delete",
                                            "Tab",
                                            "ArrowLeft",
                                            "ArrowRight",
                                            "Home",
                                            "End",
                                        ];

                                        if (
                                            /^[0-9]$/.test(e.key) ||
                                            allowedKeys.includes(e.key) ||
                                            e.ctrlKey ||
                                            e.metaKey
                                        ) {
                                            return;
                                        }

                                        e.preventDefault();
                                    }}
                                    onInput={(e) => {
                                        setCardValue(e);
                                        if (e.currentTarget.value.length > 0) {
                                            setFormErrors(prev => ({ ...prev, cardNumber: false }));
                                        }
                                    }}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${formErrors().cardNumber ? "bg-red-300/10 " : "bg-base-100"}`}
                                    placeholder="0000 0000 0000 0000"
                                />

                            </div>
                        </Show>

                        {/* Next Payment Date (Last Input) */}
                        <div class="pb-1">
                            <span class="text-sm font-medium">Next Payment Date</span>
                            <input
                                value={nextPaymentDate()}
                                onChange={(e) => setNextPaymentDate(e.target.value)}
                                type="date"
                                class="border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:z-1 sm:text-sm"
                            />
                        </div>

                    </div>

                    {/* Footer Buttons */}
                    <div class="flex justify-end mt-2 gap-1.5 pt-1">
                        <button
                            class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => {
                                props.setShowEditStock(false);
                                resetForm();
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => addStock()}
                            disabled={!props.showEditStock()}
                        >
                            Create
                        </button>
                    </div>
                </Show>

                <Show when={loading() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Editing Stock...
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
        </ModalContainer>
    );
};

export default EditStock;