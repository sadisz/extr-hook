import { ChevronDown, TriangleAlert, X } from 'lucide-solid';
import { createEffect, createSignal, For, Show } from 'solid-js';
import CustomerPicker from '../../../../components/CustomerPicker';
import axios from 'axios';
import { useZContext } from '../../ZContext';
import { useHook } from '../../../../context/HookProvider';


type ProfilesProps = {
    editUID: number;
    onClose: () => void;
    onSuccess: () => void;
}


const EditProfiles = (props: ProfilesProps) => {


    const [customerPicker, setCustomerPicker] = createSignal(false);
    const [customer, setCustomer] = createSignal("None");
    const [customerToken, setCustomerToken] = createSignal("");

    const [loading, setLoading] = createSignal(0);
    const [errorMessage, setErrorMessage] = createSignal("");
    const platforms = ["WhatsApp", "Telegram", "Instagram", "Facebook", "Website", "Others"];
    const [platform, setPlatform] = createSignal(platforms[0]);


    const [price, setPrice] = createSignal("");
    const [duration, setDuration] = createSignal("30");
    const [addTransaction, setAddTransaction] = createSignal(true);
    const [preSell, setPreSell] = createSignal(false);
    const [tvAccess, setTvAccess] = createSignal(false);
    const [profileName, setProfileName] = createSignal("");
    const [profilePin, setProfilePin] = createSignal("");

    const { customerData } = useHook();
    const { profiles } = useZContext();

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    createEffect(() => {
        const editData = profiles().find(p => p.uid === props.editUID);
        if (editData) {
            const customerInfo = customerData().find(c => c.uid === Number(editData.cs_token));
            setCustomer(customerInfo ? customerInfo.name : "None");
            setCustomerToken(editData.cs_token);
            setPlatform(editData.platform);
            setPrice(String(editData.price));
            setAddTransaction(!!editData.add_transaction);
            setPreSell(editData.status === "Pre-Sell");
            setTvAccess(!!editData.tv);
            setProfileName(editData.pname);
            setProfilePin(editData.pin);
            const duration = editData.expire_date
                ? Math.max(
                    0,
                    Math.ceil(
                        (new Date(editData.expire_date).getTime() - Date.now()) /
                        86400000
                    )
                )
                : 30;
            setDuration(duration.toString());
        }
        setErrorMessage("");
        setLoading(0);
    })


    const [inputPNAME, setInputPNAME] = createSignal(false);
    const [inputPPIN, setInputPPIN] = createSignal(false);
    const [inputPrice, setInputPrice] = createSignal(false);
    const [inputDuration, setInputDuration] = createSignal(false);

    const { setProfiles } = useZContext();

    const { setTransactionData } = useHook();


    const editProfile = async () => {

        let hasError = false;

        if (profileName().trim() === "") {
            setInputPNAME(true);
            hasError = true;
        }

        if (profilePin().trim() === "") {
            setInputPPIN(true);
            hasError = true;
        }

        if (price().trim() === "") {
            setInputPrice(true);
            hasError = true;
        }

        if (duration().trim() === "") {
            setInputDuration(true);
            hasError = true;
        }

        if (hasError) return;

        setLoading(1);

        await axios.post('/api/prod.php?k=editprofile',
            {
                uid: props.editUID,
                cs_token: preSell() ? "" : customerToken(),
                pname: profileName(),
                pin: profilePin(),
                tv: tvAccess() ? 1 : 0,
                status: preSell() ? "Pre-Sell" : "Sold",
                platform: platform(),
                price: price(),
                duration: duration(),
                add_transaction: addTransaction()
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    const updatedProfile = response.data.profile_data;

                    setProfiles(prev =>
                        prev.map(profile =>
                            profile.uid === updatedProfile.uid
                                ? { ...profile, ...updatedProfile }
                                : profile
                        )
                    );
                    props.onSuccess();
                    if (addTransaction()) {
                        setTransactionData(prev => [
                            {
                                uid: response.data.expense_id,
                                title: response.data.product_name + " Profile Sell",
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
                } else {
                    setErrorMessage(response.data.message || "An error occurred while creating the profile.");
                    setLoading(2);
                }
            })
            .catch(() => {
                setErrorMessage("An error occurred while creating the profile.");
                setLoading(2);
            });

    }

    return (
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
                {/* Title Section */}
                <div class="flex items-center justify-between pb-1">
                    <div class="flex items-center gap-2">
                        <span class="text-lg font-semibold">Edit Profile</span>
                    </div>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => props.onClose && props.onClose()}
                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>
                <Show when={loading() === 0}>
                    {/* Content Form */}
                    <div class="">

                        <div class="space-y-2 mt-2">

                            <div>
                                <span class="text-sm font-medium">Profile Name *</span>
                                <input
                                    value={profileName()}
                                    onChange={(e) => setProfileName(e.target.value)}
                                    type="text"
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm`}
                                    placeholder="e.g. John Doe"
                                    classList={{
                                        "bg-red-300/10": inputPNAME()
                                    }}
                                    onInput={(e) => {
                                        const target = e.target as HTMLInputElement;
                                        target.value.length > 0 && setInputPNAME(false);
                                    }}
                                />
                            </div>

                            <div>
                                <span class="text-sm font-medium">Profile Pin *</span>
                                <input
                                    value={profilePin()}
                                    onChange={(e) => setProfilePin(e.target.value)}
                                    type="text"
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm`}
                                    placeholder="e.g. 4444"
                                    classList={{
                                        "bg-red-300/10": inputPPIN()
                                    }}
                                    onInput={(e) => {
                                        const target = e.target as HTMLInputElement;
                                        target.value.length > 0 && setInputPPIN(false);
                                    }}
                                />
                            </div>

                            <div>
                                <span class="text-sm font-medium">
                                    Assign Customer
                                </span>

                                <button
                                    onClick={() => setCustomerPicker(true)}
                                    class="border text-start border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm cursor-pointer select-none focus:outline-none focus:ring-1 focus:ring-base-300 hover:ring-1 hover:ring-base-300 disabled:opacity-60"
                                    disabled={preSell()}
                                >
                                    {customer()}
                                </button>
                            </div>

                            <div>
                                <span class="text-sm font-medium">
                                    Platform
                                </span>

                                <div class="dropdown w-full">
                                    <button
                                        tabIndex={0}
                                        role="button"
                                        class="border text-start disabled:opacity-60 border-base-content/10 rounded-full bg-base-100 relative flex items-center w-full px-3 py-2.5 mt-1 text-sm cursor-pointer focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1"
                                        disabled={preSell()}
                                    >
                                        <div class="truncate">
                                            {platform()}
                                        </div>

                                        <div class="flex-1" />

                                        <ChevronDown class="w-4 h-4 shrink-0" />
                                    </button>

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
                                            target.value.length > 0 && setInputPrice(false);

                                        }}
                                        class="border disabled:opacity-60 border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"
                                        classList={{
                                            "bg-red-300/10": inputPrice()
                                        }}
                                        placeholder="e.g. 999"
                                        disabled={preSell()}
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
                                            target.value.length > 0 && setInputDuration(false);

                                        }}
                                        class="border disabled:opacity-60 border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm"
                                        classList={{
                                            "bg-red-300/10": inputDuration()
                                        }}
                                        placeholder="e.g. 30"
                                        disabled={preSell()}
                                    />
                                </div>
                            </div>

                            <div class="grid grid-cols-2 gap-2">
                                <label class="flex mt-1 items-center justify-between w-full border border-base-content/10 rounded-full bg-base-100 px-3 py-2.5 text-sm font-medium">
                                    <span>TV Access</span>

                                    <label class="relative inline-flex cursor-pointer items-center">
                                        <input
                                            type="checkbox"
                                            checked={tvAccess()}
                                            onInput={(e) => setTvAccess(e.currentTarget.checked)}
                                            class="peer sr-only"
                                        />

                                        <div class="relative h-6 w-11 rounded-full bg-base-300 transition-all duration-300 peer-checked:bg-lime-500 peer-focus:ring-lime-500/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:translate-x-5" />
                                    </label>
                                </label>
                                <label class="flex mt-1 items-center justify-between w-full border border-base-content/10 rounded-full bg-base-100 px-3 py-2.5 text-sm font-medium">
                                    <span>Pre Sell</span>

                                    <label class="relative inline-flex cursor-pointer items-center">
                                        <input
                                            type="checkbox"
                                            checked={preSell()}
                                            onInput={(e) => setPreSell(e.currentTarget.checked)}
                                            class="peer sr-only"
                                        />

                                        <div class="relative h-6 w-11 rounded-full bg-base-300 transition-all duration-300 peer-checked:bg-lime-500 peer-focus:ring-lime-500/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:translate-x-5" />
                                    </label>
                                </label>
                            </div>

                            <label class="flex mt-1 items-center justify-between w-full border border-base-content/10 rounded-full bg-base-100 px-3 py-2.5 text-sm font-medium">
                                <span>Add Transaction</span>

                                <label class="relative inline-flex cursor-pointer items-center">
                                    <input
                                        type="checkbox"
                                        checked={addTransaction()}
                                        onInput={(e) => setAddTransaction(e.currentTarget.checked)}
                                        class="peer sr-only"
                                    />

                                    <div class="relative h-6 w-11 rounded-full bg-base-300 transition-all duration-300 peer-checked:bg-lime-500 peer-focus:ring-lime-500/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all peer-checked:after:translate-x-5" />
                                </label>
                            </label>
                        </div>


                    </div>


                    {/* Footer Buttons */}
                    <div class="flex justify-end mt-2 gap-1.5 pt-1">
                        <button
                            class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => props.onClose && props.onClose()}
                        >
                            Cancel
                        </button>
                        <button
                            class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm
                            bg-linear-to-r from-lime-200 to-lime-300 text-gray-800
                            rounded-full px-4 md:px-5 gap-1.5 shrink-0
                            border border-base-content/5 font-medium
                            transition-all duration-150
                            active:scale-95"
                            onClick={() => {
                                editProfile();
                            }}

                        >
                            Save
                        </button>
                    </div>
                </Show>

                <Show when={loading() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Creating Profile...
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
    );
};

export default EditProfiles;