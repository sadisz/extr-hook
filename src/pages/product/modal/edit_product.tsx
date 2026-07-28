import { ImageUp, Pencil, TriangleAlert, X } from "lucide-solid";
import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, Show } from "solid-js";
import Checkbox from "../../../ux/checkbox";
import axios from "axios";


type ProductData = {
    name: string;
    description: string;
    packages: {
        name: string;
        enabled: boolean;
        price: string;
        maxProfile?: string;
        showPasswordField: boolean;
        passwordResetRequest: boolean;
        tv?: boolean;
        tv_price?: string;
        fx_duration?: string;
    }[];
    api: {
        nm: string;
        API_PATH: string;
        enabled: boolean;
        link: boolean;
    }[];
};

type EditProductProps = {
    id: string;
    icon: string;
    data: () => ProductData; // <-- Use the extracted type here
    showEditProductModal: () => boolean;
    setEditProductModal: (show: boolean) => void;
    onSuccess?: (prd_data: any) => void;
}



const EditProduct = (props: EditProductProps) => {

    const [inputCHK, setInputCHK] = createSignal([false, false, false, false, false, false, false, false, false, false, false]);
    const [loading, setLoading] = createSignal(0);
    const [error, setError] = createSignal("");

    const [iconFile, setIconFile] = createSignal<File | null>(null);
    const [preview, setPreview] = createSignal("");

    function setCHK(
        setter: (fn: (prev: boolean[]) => boolean[]) => void,
        index: number,
        value: boolean
    ) {
        setter(prev => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
    }

    



    let sc!: HTMLDivElement;

    let input!: HTMLInputElement;
    const pickImage = () => input.click();

    const onChange = (e: Event) => {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (!file) return;

        setIconFile(file);
        setPreview(URL.createObjectURL(file));
    };

    const [product, setProduct] = createSignal<ProductData>({
        name: "",
        description: "",
        packages: [
            {
                name: "Full",
                enabled: true,
                price: "",
                showPasswordField: true,
                passwordResetRequest: true
            },
            {
                name: "Shared",
                enabled: false,
                price: "",
                maxProfile: "5",
                showPasswordField: true,
                passwordResetRequest: true,
                tv: false,
                tv_price: ""
            },
            {
                name: "VIP",
                enabled: false,
                price: "",
                showPasswordField: true,
                passwordResetRequest: true
            }
        ],
        api: [
            {
                nm: "sign_in_code",
                API_PATH: "",
                enabled: false,
                link: false
            },
            {
                nm: "temporary_code",
                API_PATH: "",
                enabled: false,
                link: false
            },
            {
                nm: "household_link",
                API_PATH: "",
                enabled: false,
                link: false
            }
        ]
    });

    createEffect(() => {
        if (props.showEditProductModal()) {
            setProduct(props.data());
            setPreview(props.icon + "?t=" + Math.random().toString(36).substring(2));
        }
    });


    const addProduct = async () => {
        let ret = false;

        const required = [
            [!product().name.trim(), 1],
            [!product().description.trim(), 2],
            [product().packages[0].enabled && !product().packages[0].price, 3],
            [product().packages[1].enabled && !product().packages[1].maxProfile, 4],
            [product().packages[1].enabled && !product().packages[1].price, 5],
            [product().packages[2].enabled && !product().packages[2].price, 6],
            [product().api[0].enabled && !product().api[0].API_PATH.trim(), 7],
            [product().api[1].enabled && !product().api[1].API_PATH.trim(), 8],
            [product().api[2].enabled && !product().api[2].API_PATH.trim(), 9]
        ] as const;

        for (const [invalid, index] of required) {
            if (invalid) {
                setCHK(setInputCHK, index, true);
                ret = true;
            }
        }

        if (ret) return;
        setLoading(1);

        const fd = new FormData();

        fd.append("data", JSON.stringify(product())); // JSON
        fd.append("icon", iconFile()!); // File
        fd.append("id", String(props.id));

        await axios.post('/api/product.php?k=edit-product',
            fd,
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    props.setEditProductModal(false);
                    props.onSuccess?.(response.data.pdata);
                    resetCProduct();
                } else {
                    setError(response.data.error || "An error occurred while adding the product.");
                    setLoading(2);
                }
            })
            .catch(() => {
                setError("An error occurred while adding the product.");
                setLoading(2);
            });


    };

    const resetCProduct = () => {
        setTimeout(() => {
            sc.scrollTo(0, 0);
            setLoading(0);
            setProduct({
                name: "",
                description: "",
                packages: [
                    {
                        name: "Full",
                        enabled: true,
                        price: "",
                        showPasswordField: true,
                        passwordResetRequest: true

                    },
                    {
                        name: "Shared",
                        enabled: false,
                        price: "",
                        maxProfile: "5",
                        showPasswordField: true,
                        passwordResetRequest: true,
                        tv: false,
                        tv_price: ""

                    },
                    {
                        name: "VIP",
                        enabled: false,
                        price: "",
                        showPasswordField: true,
                        passwordResetRequest: true

                    }
                ],
                api: [
                    {
                        nm: "sign_in_code",
                        API_PATH: "",
                        enabled: false,
                        link: false
                    },
                    {
                        nm: "temporary_code",
                        API_PATH: "",
                        enabled: false,
                        link: false
                    },
                    {
                        nm: "household_link",
                        API_PATH: "",
                        enabled: false,
                        link: false
                    }
                ]

            });
            setPreview("");
            setIconFile(null);
        }, 260);
    };


    return (
        <ModalContainer
            isOpen={props.showEditProductModal()}
            onClose={() => props.setEditProductModal(false)}
        >
            <div class="p-4">

                {/* Title Section*/}
                <div class="flex items-center justify-between pb-1">
                    <span class="text-lg font-semibold">Edit Product</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setEditProductModal(false);
                            resetCProduct();
                        }}
                        disabled={loading() === 1}

                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={loading() === 0} >

                    <div ref={sc} class="overflow-y-auto max-h-[80dvh] md:max-h-[65dvh] scrollbar-hide">



                        <div class="w-full flex items-center justify-center my-4">
                            <div
                                class="group relative h-24 w-24"
                                onClick={pickImage}
                            >
                                <input
                                    ref={input}
                                    type="file"
                                    accept="image/*"
                                    class="hidden"
                                    onChange={(e) => {
                                        onChange(e);
                                        setCHK(setInputCHK, 0, false);
                                    }


                                    }
                                />

                                <div
                                    class="h-full w-full overflow-hidden rounded-full border border-dashed border-base-content/20 bg-base-100 transition-colors hover:border-lime-300 hover:bg-lime-300/5 active:border-lime-400 active:bg-lime-300/10"
                                    classList={
                                        {
                                            "border-lime-400 bg-lime-300/10": !!preview(),
                                            "border-red-400/30 bg-red-300/10": inputCHK()[0]
                                        }

                                    }
                                >
                                    {preview() ? (
                                        <img
                                            src={preview()}
                                            alt="Preview"
                                            class="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div class="flex flex-col h-full w-full items-center justify-center text-base-content/30 gap-0.5">
                                            <ImageUp class="w-5 h-5" />
                                            <span class="text-xs font-semibold">Upload Icon</span>
                                        </div>
                                    )}
                                </div>

                                {preview() && (
                                    <div
                                        class="absolute bottom-0 right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-lime-400 bg-lime-300"
                                    >
                                        <Pencil size={14} class="text-base-content/70" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div class="space-y-2 mt-2">
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Product Name
                                </span>
                                <input
                                    type="text"
                                    maxLength={64}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`}
                                    classList={{ "bg-red-300/10": inputCHK()[1] }}
                                    placeholder="Enter customer name"
                                    value={product().name}
                                    onInput={(e) => {
                                        setProduct(prev => ({ ...prev, name: e.target.value }));
                                        setCHK(setInputCHK, 1, false);
                                    }}
                                />
                            </div>

                            <div>
                                <span class="text-sm font-medium">
                                    Product Desc*
                                </span>
                                <input
                                    type="text"
                                    maxLength={64}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`}
                                    placeholder="Enter product description"
                                    value={product().description}
                                    classList={{ "bg-red-300/10": inputCHK()[2] }}
                                    onInput={(e) => {
                                        setProduct(prev => ({ ...prev, description: e.target.value }));
                                        setCHK(setInputCHK, 2, false);
                                    }}
                                />
                            </div>

                            <div>
                                <span class="text-sm font-medium">
                                    Configure Packages
                                </span>
                            </div>



                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().packages[0].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.packages[0].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">Full Package</span>
                                        <span class="text-sm text-base-content/70">
                                            Complete access to all features
                                        </span>
                                    </div>
                                </Checkbox>

                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().packages[0].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().packages[0].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().packages[0].enabled,
                                            "mt-0 overflow-hidden": !product().packages[0].enabled,
                                        }}
                                    >

                                        {/* Package Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                Package Price*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                classList={{ "bg-red-300/10": inputCHK()[3] }}
                                                placeholder="e.g. 1150"
                                                value={product().packages[0].price}

                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[0].price = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 3, false);

                                                }}
                                            />
                                        </div>

                                        {/* Fixed Duration */}
                                        <div class="mb-3 hidden">
                                            <label class="text-sm font-medium">
                                                Fixed Duration*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"

                                                placeholder="e.g. 1-12 months"
                                                value={product().packages[0].fx_duration}

                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[0].fx_duration = e.target.value || "";
                                                        return next;
                                                    })
                                                }}
                                            />
                                        </div>

                                        <div class="flex flex-col gap-2">

                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[0].showPasswordField}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[0] = {
                                                            ...next.packages[0],
                                                            showPasswordField: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Show Password Field</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to view account password.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>
                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[0].passwordResetRequest}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[0] = {
                                                            ...next.packages[0],
                                                            passwordResetRequest: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Allow Password Reset</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to request a password reset.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>

                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* Shared Package */}
                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().packages[1].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.packages[1].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">Shared Package</span>
                                        <span class="text-sm text-base-content/70">
                                            Multiple profiles under one package.
                                        </span>
                                    </div>
                                </Checkbox>

                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().packages[1].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().packages[1].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().packages[1].enabled,
                                            "mt-0 overflow-hidden": !product().packages[1].enabled,
                                        }}
                                    >


                                        {/* Max Profile */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                Max Profile*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                classList={{ "bg-red-300/10": inputCHK()[4] }}
                                                placeholder="e.g. 5"
                                                value={product().packages[1].maxProfile}
                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1].maxProfile = e.target.value;
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 4, false);
                                                }}
                                            />
                                        </div>

                                        {/* Profile Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                Profile Price*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                classList={{ "bg-red-300/10": inputCHK()[5] }}
                                                placeholder="e.g. 200"
                                                value={product().packages[1].price}

                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1].price = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 5, false);
                                                }}
                                            />
                                        </div>

                                        {/* Fixed Duration */}
                                        <div class="mb-3 hidden">
                                            <label class="text-sm font-medium">
                                                Fixed Duration*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"

                                                placeholder="e.g. 1-12 months"
                                                value={product().packages[1].fx_duration}

                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1].fx_duration = e.target.value || "";
                                                        return next;
                                                    })
                                                }}
                                            />
                                        </div>

                                        <div class="flex flex-col gap-2">

                                            {/* TV Extra */}

                                            <div class="w-full rounded-2xl border border-base-content/4 bg-base-100 p-3">
                                                <Checkbox
                                                    checked={product().packages[1].tv}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1].tv = checked;
                                                        return next;
                                                    })}
                                                    checkboxHW="h-6 w-6"
                                                    pointerHW="h-3.5 w-3.5"
                                                >
                                                    <div class="ml-2 flex flex-col gap-1">
                                                        <span class="text-base font-medium">TV Package</span>
                                                        <span class="text-sm text-base-content/70">
                                                            Add a TV package to Profiles.
                                                        </span>
                                                    </div>
                                                </Checkbox>

                                                <div
                                                    class="grid transition-all duration-300 ease-in-out"
                                                    classList={{
                                                        "grid-rows-[1fr] opacity-100": product().packages[1].tv,
                                                        "grid-rows-[0fr] opacity-0": !product().packages[1].tv,
                                                    }}
                                                >
                                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                                        classList={{
                                                            "mt-3 overflow-hidden": product().packages[1].tv,
                                                            "mt-0 overflow-hidden": !product().packages[1].tv,
                                                        }}
                                                    >

                                                        {/* Package Price */}
                                                        <div class="mb-3">
                                                            <label class="text-sm font-medium">
                                                                Package Extra*
                                                            </label>

                                                            <input
                                                                maxLength={32}
                                                                type="text"
                                                                inputmode="numeric"
                                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                                placeholder="e.g. 120"
                                                                value={product().packages[1].tv_price}
                                                                classList={{ "bg-red-300/10": inputCHK()[10] }}
                                                                onInput={(e) => {
                                                                    const target = e.target as HTMLInputElement;
                                                                    target.value = target.value.replace(/\D/g, "");
                                                                    if (target.value.length > 10) {
                                                                        target.value = target.value.slice(0, 10);
                                                                    }
                                                                    setProduct(prev => {
                                                                        const next = { ...prev };
                                                                        next.packages[1].tv_price = e.target.value || "";
                                                                        return next;
                                                                    })
                                                                    setCHK(setInputCHK, 10, false);

                                                                }}
                                                            />
                                                        </div>


                                                    </div>
                                                </div>
                                            </div>

                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[1].showPasswordField}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1] = {
                                                            ...next.packages[1],
                                                            showPasswordField: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Show Password Field</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to view account password.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>
                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[1].passwordResetRequest}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[1] = {
                                                            ...next.packages[1],
                                                            passwordResetRequest: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Allow Password Reset</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to request a password reset.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>

                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* VIP Package */}

                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().packages[2].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.packages[2].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">VIP Package</span>
                                        <span class="text-sm text-base-content/70">
                                            Exclusive access to premium features.
                                        </span>
                                    </div>
                                </Checkbox>

                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().packages[2].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().packages[2].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().packages[2].enabled,
                                            "mt-0 overflow-hidden": !product().packages[2].enabled,
                                        }}
                                    >

                                        {/* Package Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                Package Price*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                placeholder="e.g. 400"
                                                value={product().packages[2].price}
                                                classList={{ "bg-red-300/10": inputCHK()[6] }}
                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[2].price = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 6, false);

                                                }}
                                            />
                                        </div>

                                        {/* Fixed Duration */}
                                        <div class="mb-3 hidden">
                                            <label class="text-sm font-medium ">
                                                Fixed Duration*
                                            </label>

                                            <input
                                                maxLength={28}
                                                type="text"
                                                inputmode="numeric"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"

                                                placeholder="e.g. 1-12 months"
                                                value={product().packages[2].fx_duration}

                                                onInput={(e) => {
                                                    const target = e.target as HTMLInputElement;
                                                    target.value = target.value.replace(/\D/g, "");
                                                    if (target.value.length > 10) {
                                                        target.value = target.value.slice(0, 10);
                                                    }
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[2].fx_duration = e.target.value || "";
                                                        return next;
                                                    })
                                                }}
                                            />
                                        </div>

                                        <div class="flex flex-col gap-2">

                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[2].showPasswordField}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[2] = {
                                                            ...next.packages[2],
                                                            showPasswordField: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Show Password Field</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to view account password.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>
                                            <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3">
                                                <Checkbox
                                                    checked={product().packages[2].passwordResetRequest}
                                                    onChange={(checked) => setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.packages[2] = {
                                                            ...next.packages[2],
                                                            passwordResetRequest: checked
                                                        };
                                                        return next;
                                                    })}
                                                    checkboxHW="h-5 w-5"
                                                    pointerHW="h-3 w-3"
                                                >
                                                    <div class="ml-2 flex flex-col">
                                                        <span class="font-medium">Allow Password Reset</span>
                                                        <span class="text-xs text-base-content/70">
                                                            Allow users to request a password reset.
                                                        </span>
                                                    </div>
                                                </Checkbox>
                                            </div>

                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* API Section */}

                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().api[0].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.api[0].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">Sign In Code API</span>
                                        <span class="text-sm text-base-content/70">
                                            Enable or disable Sign In Code API.
                                        </span>
                                    </div>
                                </Checkbox>

                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().api[0].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().api[0].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().api[0].enabled,
                                            "mt-0 overflow-hidden": !product().api[0].enabled,
                                        }}
                                    >

                                        {/* Package Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                API Path*
                                            </label>

                                            <input
                                                maxLength={32}
                                                type="text"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                placeholder="e.g. /api/signin_api.php"
                                                value={product().api[0].API_PATH}
                                                classList={{ "bg-red-300/10": inputCHK()[7] }}
                                                onInput={(e) => {
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.api[0].API_PATH = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 7, false);
                                                }}
                                            />
                                        </div>

                                        <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3 hidden">
                                            <Checkbox
                                                checked={product().api[0].link}
                                                onChange={(checked) => setProduct(prev => {
                                                    const next = { ...prev };
                                                    next.api[0] = {
                                                        ...next.api[0],
                                                        link: checked
                                                    };
                                                    return next;
                                                })}
                                                checkboxHW="h-5 w-5"
                                                pointerHW="h-3 w-3"
                                            >
                                                <div class="ml-2 flex flex-col">
                                                    <span class="font-medium">API TYPE LINK</span>
                                                    <span class="text-xs text-base-content/70">
                                                        Check IF API return link instead of a code.
                                                    </span>
                                                </div>
                                            </Checkbox>
                                        </div>


                                    </div>
                                </div>
                            </div>


                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().api[1].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.api[1].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">Temporary Code API</span>
                                        <span class="text-sm text-base-content/70">
                                            Enable or disable Temporary Code API.
                                        </span>
                                    </div>
                                </Checkbox>



                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().api[1].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().api[1].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().api[1].enabled,
                                            "mt-0 overflow-hidden": !product().api[1].enabled,
                                        }}
                                    >

                                        {/* Package Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                API Path*
                                            </label>

                                            <input
                                                maxLength={32}
                                                type="text"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                placeholder="e.g. /api/temporary_api.php"
                                                value={product().api[1].API_PATH}
                                                classList={{ "bg-red-300/10": inputCHK()[8] }}
                                                onInput={(e) => {
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.api[1].API_PATH = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 8, false);
                                                }}
                                            />
                                        </div>


                                        <div class="rounded-xl border border-base-content/4 bg-base-200/20 p-3 hidden">
                                            <Checkbox
                                                checked={product().api[1].link}
                                                onChange={(checked) => setProduct(prev => {
                                                    const next = { ...prev };
                                                    next.api[1] = {
                                                        ...next.api[1],
                                                        link: checked
                                                    };
                                                    return next;
                                                })}
                                                checkboxHW="h-5 w-5"
                                                pointerHW="h-3 w-3"
                                            >
                                                <div class="ml-2 flex flex-col">
                                                    <span class="font-medium">API TYPE LINK</span>
                                                    <span class="text-xs text-base-content/70">
                                                        Check IF API return link instead of a code.
                                                    </span>
                                                </div>
                                            </Checkbox>
                                        </div>


                                    </div>
                                </div>
                            </div>


                            <div class="w-full rounded-2xl border border-base-content/10 bg-base-100 p-4">
                                <Checkbox
                                    checked={product().api[2].enabled}
                                    onChange={(checked) => setProduct(prev => {
                                        const next = { ...prev };
                                        next.api[2].enabled = checked;
                                        return next;
                                    })}
                                    checkboxHW="h-6 w-6"
                                    pointerHW="h-3.5 w-3.5"
                                >
                                    <div class="ml-2 flex flex-col gap-1">
                                        <span class="text-base font-medium">Household Code API</span>
                                        <span class="text-sm text-base-content/70">
                                            Enable or disable Household Code API.
                                        </span>
                                    </div>
                                </Checkbox>

                                <div
                                    class="grid transition-all duration-300 ease-in-out"
                                    classList={{
                                        "grid-rows-[1fr] opacity-100": product().api[2].enabled,
                                        "grid-rows-[0fr] opacity-0": !product().api[2].enabled,
                                    }}
                                >
                                    <div class="overflow-hidden transition-all duration-300 ease-in-out"
                                        classList={{
                                            "mt-3 overflow-hidden": product().api[2].enabled,
                                            "mt-0 overflow-hidden": !product().api[2].enabled,
                                        }}
                                    >

                                        {/* Package Price */}
                                        <div class="mb-3">
                                            <label class="text-sm font-medium">
                                                API Path*
                                            </label>

                                            <input
                                                maxLength={32}
                                                type="text"
                                                class="mt-1 block w-full rounded-full border border-base-content/10 bg-base-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-base-300"
                                                placeholder="e.g. /api/household_api.php"
                                                value={product().api[2].API_PATH}
                                                classList={{ "bg-red-300/10": inputCHK()[9] }}
                                                onInput={(e) => {
                                                    setProduct(prev => {
                                                        const next = { ...prev };
                                                        next.api[2].API_PATH = e.target.value || "";
                                                        return next;
                                                    })
                                                    setCHK(setInputCHK, 9, false);

                                                }}
                                            />
                                        </div>


                                    </div>
                                </div>
                            </div>

                            <div class="flex sticky bottom-0 justify-end pt-3 gap-1.5 bg-theme-cs">
                                <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => {
                                    props.setEditProductModal(false);
                                    resetCProduct();
                                }}>
                                    Cancel
                                </button>
                                <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                                    onClick={addProduct}
                                >
                                    Save
                                </button>
                            </div>

                        </div>

                    </div>
                </Show>
                {/* Loading */}
                <Show when={loading() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Updating Product...
                        </span>
                    </div>
                </Show>
                <Show when={loading() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {error() || "An error occurred while updating the product."}
                            </span>

                        </div>
                        <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => {
                                setLoading(0);
                                setError("");
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </Show>
            </div>
        </ModalContainer>
    )
}

export default EditProduct;