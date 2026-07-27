import { Pen, Trash } from "lucide-solid";
import { createSignal, onMount, Show } from "solid-js";

type ProductCardProps = {
    data: string;
    icon: string;
    id: string;
    sid: string;
    onClick?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
};

const ProductCard = (props: ProductCardProps) => {
    const data = JSON.parse(props.data);

    const [image, setImage] = createSignal<HTMLImageElement>();
    const [failed, setFailed] = createSignal(false);

    onMount(() => {
        const img = new Image();

        img.onload = () => {
            setImage(img);
            setFailed(false);
        };

        img.onerror = () => {
            setFailed(true);
        };

        img.src = props.icon+"?t=" + Math.random().toString(36).substring(2);
    });


    return (
        <div class="flex h-64 w-full flex-col overflow-hidden rounded-2xl border border-base-content/5 bg-base-100 transition-all duration-200 [&:not(:has(button:hover))]:hover:bg-base-200 [&:not(:has(button:active))]:active:bg-base-200"

            onClick={props.onClick}

        >
            {/* Top Zone: Info and Identity */}
            <div class="p-5">
                <div class="grid grid-cols-[auto_1fr] items-center gap-2">
                    {/* App Icon */}
                    <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-base-content/5 p-1.5">
                        <Show
                            when={image()}
                            fallback={
                                <Show
                                    when={failed()}
                                    fallback={
                                        <div class="h-5 w-5 animate-spin rounded-full border-2 border-base-content/20 border-t-base-content/60" />
                                    }
                                >
                                    <div class="flex h-full w-full items-center justify-center text-base-content/40">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            class="h-5 w-5"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </div>
                                </Show>
                            }
                        >
                            {(img) => (
                                <img
                                    src={img().src}
                                    draggable="false"
                                    alt="Product icon"
                                    class="h-full w-full rounded-md object-contain"
                                />
                            )}
                        </Show>
                    </div>
                    <div class="min-w-0">
                        <span class="text-base font-medium mr-1 truncate block">{data.name}</span>
                        <span class="mt-0.5 mr-5 truncate block text-sm text-base-content/50">
                            {data.description}
                        </span>

                    </div>

                </div>
            </div>

            {/* Pricing */}
            <div class="px-4 pb-4">
                <span class="mb-2.5 block text-[10px] font-bold uppercase tracking-widest text-base-content/40">
                    Pricing Tiers
                </span>

                <div class="flex w-full overflow-hidden rounded-xl border border-base-content/5">
                    {/* Package 1 */}
                    <div
                        class="flex flex-1 flex-col items-center justify-center border-r border-base-content/5 py-2.5"
                        classList={{
                            "bg-transparent": data.packages[0].enabled,
                            "bg-base-content/3 opacity-50":
                                !data.packages[0].enabled,
                        }}
                    >
                        <span
                            class="text-[12px] font-semibold uppercase tracking-wider"
                            classList={{
                                "text-base-content":
                                    data.packages[0].enabled,
                                "text-base-content/50":
                                    !data.packages[0].enabled,
                            }}
                        >
                            {data.packages[0].name}
                        </span>

                        <span
                            class="mt-0.5 font-mono text-sm"
                            classList={{
                                "text-base-content":
                                    data.packages[0].enabled,
                                "text-base-content/50":
                                    !data.packages[0].enabled,
                            }}
                        >
                            {data.packages[0].enabled
                                ? "৳" + data.packages[0].price
                                : "N/A"}
                        </span>
                    </div>

                    {/* Package 2 */}
                    <div
                        class="flex flex-1 flex-col items-center justify-center border-r border-base-content/5 py-2.5"
                        classList={{
                            "bg-transparent": data.packages[1].enabled,
                            "bg-base-content/3 opacity-50":
                                !data.packages[1].enabled,
                        }}
                    >
                        <span
                            class="text-[12px] font-semibold uppercase tracking-wider"
                            classList={{
                                "text-base-content":
                                    data.packages[1].enabled,
                                "text-base-content/50":
                                    !data.packages[1].enabled,
                            }}
                        >
                            {data.packages[1].name}
                        </span>

                        <span
                            class="mt-0.5 font-mono text-sm"
                            classList={{
                                "text-base-content":
                                    data.packages[1].enabled,
                                "text-base-content/50":
                                    !data.packages[1].enabled,
                            }}
                        >
                            {data.packages[1].enabled
                                ? "৳" + data.packages[1].price
                                : "N/A"}
                        </span>
                    </div>

                    {/* Package 3 */}
                    <div
                        class="flex flex-1 flex-col items-center justify-center py-2.5"
                        classList={{
                            "bg-transparent": data.packages[2].enabled,
                            "bg-base-content/3 opacity-50":
                                !data.packages[2].enabled,
                        }}
                    >
                        <span
                            class="text-[12px] font-semibold uppercase tracking-wider"
                            classList={{
                                "text-base-content":
                                    data.packages[2].enabled,
                                "text-base-content/50":
                                    !data.packages[2].enabled,
                            }}
                        >
                            {data.packages[2].name}
                        </span>

                        <span
                            class="mt-0.5 font-mono text-sm"
                            classList={{
                                "text-base-content":
                                    data.packages[2].enabled,
                                "text-base-content/50":
                                    !data.packages[2].enabled,
                            }}
                        >
                            {data.packages[2].enabled
                                ? "৳" + data.packages[2].price
                                : "N/A"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Bottom Zone: Actions */}
            <div class="mt-auto flex items-center justify-between px-4 pb-4"
            >
                <div class="flex items-center gap-3">
                    {/* I will add something maybe */}
                </div>

                <div class="flex items-center gap-3">
                    <button class="btn btn-circle btn-ghost bg-base-200"
                        onClick={(e) => {
                            e.stopPropagation();
                            props.onEdit && props.onEdit();
                        }}
                    >
                        <Pen class="h-4 w-4" />
                    </button>

                    <button class="btn btn-circle btn-ghost bg-base-200"
                        onClick={(e) => {
                            e.stopPropagation();
                            props.onDelete && props.onDelete();
                        }}
                    >
                        <Trash class="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;