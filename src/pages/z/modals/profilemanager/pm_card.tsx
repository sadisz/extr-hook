import { Pen, Trash, Tv } from "lucide-solid";
import { createEffect, createSignal, createMemo, onCleanup, Show, Switch, Match } from "solid-js";


type PM_LISTXCARDProps = {
    uid: number;
    pn: string;
    pin: string;
    platform: string;
    price: number;
    cs: string;
    exp: string;
    status: string;
    tv: number;
    onEdit?: (uid: number) => void;
    onDelete?: (uid: number) => void;
};

export const PMCARD = (props: PM_LISTXCARDProps) => {

    // Derived values wrapped in createMemo to preserve reactivity
    const cs_nm = createMemo(() => props.cs || "None");
    const p_nm = createMemo(() => props.pn || "None");
    const exp_dt = createMemo(() => props.exp?.split(" ")[0] || "None");
    const fx_date = createMemo(() => props.exp ? props.exp.replace(" ", "T") + "Z" : "None");

    const [hid] = createSignal(false);
    const [ts, setTs] = createSignal({
        d: 0,
        h: 0,
        m: 0,
        isExpired: 0
    });

    createEffect(() => {
        // Accessing reactive variables inside createEffect auto-subscribes to their changes
        const currentFxDate = fx_date();
        const currentStatus = props.status;

        if (currentStatus === "Pre-Sell" && currentFxDate === "None") {
            setTs({ d: 0, h: 0, m: 0, isExpired: 0 });
            return;
        }

        const calculateTimeRemaining = () => {
            const now = new Date().getTime();
            const target = new Date(currentFxDate).getTime();
            const distance = target - now;

            if (distance < 0) {
                return { d: 0, h: 0, m: 0, isExpired: 2 };
            }

            const d = Math.floor(distance / (1000 * 60 * 60 * 24));
            const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const isExpired = d < 3 ? 1 : 0;

            return { d, h, m, isExpired };
        };

        setTs(calculateTimeRemaining());

        const timer = setInterval(() => {
            setTs(calculateTimeRemaining());
        }, 60000);

        onCleanup(() => clearInterval(timer));
    });

    return (
        <div class="border border-base-content/10 rounded-xl bg-base-100 py-2.5 px-3 grid gap-1 w-full">
            <div class="flex items-center justify-between">
                <div class="flex">

                    <Show
                        when={props.status === "Pre-Sell"}
                        fallback={
                            <div
                                class={`mr-1 select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center ${hid() ? "hidden" : ""
                                    }`}
                                classList={{
                                    "bg-orange-200 text-orange-900": ts().isExpired === 1,
                                    "bg-red-200 text-red-900 font-bold": ts().isExpired === 2,
                                    "bg-green-200 text-green-900": ts().isExpired === 0,
                                }}
                            >
                                {fx_date() === "None" ? (
                                    "No Expire"
                                ) : ts().isExpired === 2 ? (
                                    "Expired"
                                ) : (
                                    <>
                                        {ts().d}D {ts().h}H {ts().m}M
                                    </>
                                )}
                            </div>
                        }
                    >
                        <div class="mr-1 select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center bg-orange-200 text-orange-900">
                            Pre-Sell
                        </div>
                    </Show>

                    <Show when={props.tv === 1}>
                        <div class="border border-base-content/5 bg-primary/20 p-1.5 rounded-full shrink-0">
                            <Tv class="w-3 h-3" />
                        </div>
                    </Show>

                </div>

                <div class="flex gap-2">
                    <button
                        class="btn btn-sm btn-circle btn-ghost bg-base-200"
                        onClick={() => props.onDelete?.(props.uid)}
                    >
                        <Trash class="h-4 w-4" />
                    </button>
                    <button
                        class="btn btn-sm btn-circle btn-ghost bg-base-200"
                        onClick={() => props.onEdit?.(props.uid)}
                    >
                        <Pen class="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div class="grid gap-x-4 gap-y-3 mt-1 font-satoshi-medium">
                <div class="grid grid-cols-5">
                    <div class="flex col-span-3">
                        <span class="text-base-content/60 text-[14px] select-none mr-1 whitespace-nowrap">PN :</span>
                        <span class="text-[14px] whitespace-nowrap truncate">{p_nm()}</span>
                    </div>
                    <div class="flex justify-end items-end col-span-2">
                        <span class="text-base-content/60 text-[14px] select-none mr-1 whitespace-nowrap">PIN :</span>
                        <span class="text-[14px] whitespace-nowraps">{props.pin}</span>
                    </div>
                </div>
                <div class="grid grid-cols-2">
                    <div class="flex items-center gap-1">
                        <Switch fallback={
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-orange-300" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C17.5228 2 22 6.47715 22 12C22 15.3137 19.3137 18 16 18C12.6863 18 10 15.3137 10 12C10 11.4477 9.55228 11 9 11C8.44772 11 8 11.4477 8 12C8 16.4183 11.5817 20 16 20C16.8708 20 17.7084 19.8588 18.4932 19.6016C16.7458 21.0956 14.4792 22 12 22C6.6689 22 2.3127 17.8283 2.0166 12.5713C2.23647 9.45772 4.83048 7 8 7C11.3137 7 14 9.68629 14 13C14 13.5523 14.4477 14 15 14C15.5523 14 16 13.5523 16 13C16 8.58172 12.4183 5 8 5C6.50513 5 5.1062 5.41032 3.90918 6.12402C5.72712 3.62515 8.67334 2 12 2Z"></path></svg>
                        }>
                            <Match when={props.platform === "Telegram"}>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-400" viewBox="0 0 24 24" fill="currentColor"><path d="M2.14753 11.8099C7.3949 9.52374 10.894 8.01654 12.6447 7.28833C17.6435 5.20916 18.6822 4.84799 19.3592 4.83606C19.5081 4.83344 19.8411 4.87034 20.0567 5.04534C20.2388 5.1931 20.2889 5.39271 20.3129 5.5328C20.3369 5.6729 20.3667 5.99204 20.343 6.2414C20.0721 9.08763 18.9 15.9947 18.3037 19.1825C18.0514 20.5314 17.5546 20.9836 17.0736 21.0279C16.0283 21.1241 15.2345 20.3371 14.2221 19.6735C12.6379 18.635 11.7429 17.9885 10.2051 16.9751C8.42795 15.804 9.58001 15.1603 10.5928 14.1084C10.8579 13.8331 15.4635 9.64397 15.5526 9.26395C15.5637 9.21642 15.5741 9.03926 15.4688 8.94571C15.3636 8.85216 15.2083 8.88415 15.0962 8.9096C14.9373 8.94566 12.4064 10.6184 7.50365 13.928C6.78528 14.4212 6.13461 14.6616 5.55163 14.649C4.90893 14.6351 3.67265 14.2856 2.7536 13.9869C1.62635 13.6204 0.730432 13.4267 0.808447 12.8044C0.849081 12.4803 1.29544 12.1488 2.14753 11.8099Z"></path></svg>
                            </Match>
                            <Match when={props.platform === "WhatsApp"}>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-green-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12.001 2C17.5238 2 22.001 6.47715 22.001 12C22.001 17.5228 17.5238 22 12.001 22C10.1671 22 8.44851 21.5064 6.97086 20.6447L2.00516 22L3.35712 17.0315C2.49494 15.5536 2.00098 13.8345 2.00098 12C2.00098 6.47715 6.47813 2 12.001 2ZM8.59339 7.30019L8.39232 7.30833C8.26293 7.31742 8.13607 7.34902 8.02057 7.40811C7.93392 7.45244 7.85348 7.51651 7.72709 7.63586C7.60774 7.74855 7.53857 7.84697 7.46569 7.94186C7.09599 8.4232 6.89729 9.01405 6.90098 9.62098C6.90299 10.1116 7.03043 10.5884 7.23169 11.0336C7.63982 11.9364 8.31288 12.8908 9.20194 13.7759C9.4155 13.9885 9.62473 14.2034 9.85034 14.402C10.9538 15.3736 12.2688 16.0742 13.6907 16.4482C13.6907 16.4482 14.2507 16.5342 14.2589 16.5347C14.4444 16.5447 14.6296 16.5313 14.8153 16.5218C15.1066 16.5068 15.391 16.428 15.6484 16.2909C15.8139 16.2028 15.8922 16.159 16.0311 16.0714C16.0311 16.0714 16.0737 16.0426 16.1559 15.9814C16.2909 15.8808 16.3743 15.81 16.4866 15.6934C16.5694 15.6074 16.6406 15.5058 16.6956 15.3913C16.7738 15.2281 16.8525 14.9166 16.8838 14.6579C16.9077 14.4603 16.9005 14.3523 16.8979 14.2854C16.8936 14.1778 16.8047 14.0671 16.7073 14.0201L16.1258 13.7587C16.1258 13.7587 15.2563 13.3803 14.7245 13.1377C14.6691 13.1124 14.6085 13.1007 14.5476 13.097C14.4142 13.0888 14.2647 13.1236 14.1696 13.2238C14.1646 13.2218 14.0984 13.279 13.3749 14.1555C13.335 14.2032 13.2415 14.3069 13.0798 14.2972C13.0554 14.2955 13.0311 14.292 13.0074 14.2858C12.9419 14.2685 12.8781 14.2457 12.8157 14.2193C12.692 14.1668 12.6486 14.1469 12.5641 14.1105C11.9868 13.8583 11.457 13.5209 10.9887 13.108C10.8631 12.9974 10.7463 12.8783 10.6259 12.7616C10.2057 12.3543 9.86169 11.9211 9.60577 11.4938C9.5918 11.4705 9.57027 11.4368 9.54708 11.3991C9.50521 11.331 9.45903 11.25 9.44455 11.1944C9.40738 11.0473 9.50599 10.9291 9.50599 10.9291C9.50599 10.9291 9.74939 10.663 9.86248 10.5183C9.97128 10.379 10.0652 10.2428 10.125 10.1457C10.2428 9.95633 10.2801 9.76062 10.2182 9.60963C9.93764 8.92565 9.64818 8.24536 9.34986 7.56894C9.29098 7.43545 9.11585 7.33846 8.95659 7.32007C8.90265 7.31384 8.84875 7.30758 8.79459 7.30402C8.66053 7.29748 8.5262 7.29892 8.39232 7.30833L8.59339 7.30019Z"></path></svg>
                            </Match>
                            <Match when={props.platform === "Facebook"}>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12.001 2C6.47813 2 2.00098 6.47715 2.00098 12C2.00098 16.9913 5.65783 21.1283 10.4385 21.8785V14.8906H7.89941V12H10.4385V9.79688C10.4385 7.29063 11.9314 5.90625 14.2156 5.90625C15.3097 5.90625 16.4541 6.10156 16.4541 6.10156V8.5625H15.1931C13.9509 8.5625 13.5635 9.33334 13.5635 10.1242V12H16.3369L15.8936 14.8906H13.5635V21.8785C18.3441 21.1283 22.001 16.9913 22.001 12C22.001 6.47715 17.5238 2 12.001 2Z"></path></svg>
                            </Match>
                            <Match when={props.platform === "Website"}>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-300" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM16.0043 12.8777C15.6589 12.3533 15.4097 11.9746 14.4622 12.1248C12.6717 12.409 12.4732 12.7224 12.3877 13.2375L12.3636 13.3943L12.3393 13.5597C12.2416 14.2428 12.2453 14.5012 12.5589 14.8308C13.8241 16.1582 14.582 17.115 14.8116 17.6746C14.9237 17.9484 15.2119 18.7751 15.0136 19.5927C16.2372 19.1066 17.3156 18.3332 18.1653 17.3559C18.2755 16.9821 18.3551 16.5166 18.3551 15.9518V15.8472C18.3551 14.9247 18.3551 14.504 17.7031 14.1314C17.428 13.9751 17.2227 13.881 17.0582 13.8064C16.691 13.6394 16.4479 13.5297 16.1198 13.0499C16.0807 12.9928 16.0425 12.9358 16.0043 12.8777ZM12 3.83333C9.68259 3.83333 7.59062 4.79858 6.1042 6.34896C6.28116 6.47186 6.43537 6.64453 6.54129 6.88256C6.74529 7.34029 6.74529 7.8112 6.74529 8.22764C6.74488 8.55621 6.74442 8.8672 6.84992 9.09302C6.99443 9.40134 7.6164 9.53227 8.16548 9.64736C8.36166 9.68867 8.56395 9.73083 8.74797 9.78176C9.25405 9.92233 9.64554 10.3765 9.95938 10.7412C10.0896 10.8931 10.2819 11.1163 10.3783 11.1717C10.4286 11.1356 10.59 10.9608 10.6699 10.6735C10.7307 10.4547 10.7134 10.2597 10.6239 10.1543C10.0648 9.49445 10.0952 8.2232 10.268 7.75495C10.5402 7.01606 11.3905 7.07058 12.012 7.11097C12.2438 7.12589 12.4626 7.14023 12.6257 7.11976C13.2482 7.04166 13.4396 6.09538 13.575 5.91C13.8671 5.50981 14.7607 4.9071 15.3158 4.53454C14.3025 4.08382 13.1805 3.83333 12 3.83333Z"></path></svg>
                            </Match>
                        </Switch>
                        <span class="flex-1 text-[15px] select-none whitespace-nowrap">{props.platform}</span>
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-[15px] font-satoshi font-semibold select-none whitespace-nowrap">
                            {props.price === 0 ? "৳ 0" : `৳ ${props.price}`}
                        </span>
                    </div>
                </div>
                <div class="grid grid-cols-2">
                    <div class="flex">
                        <span class="text-base-content/60 text-[14px] select-none mr-1 whitespace-nowrap">CS :</span>
                        <span class="text-[14px] whitespace-nowrap truncate">{cs_nm()}</span>
                    </div>
                    <div class="flex justify-end items-end">
                        <span class="text-base-content/60 text-[14px] select-none mr-1 whitespace-nowrap">Exp :</span>
                        <span class="text-[14px] whitespace-nowrap">{exp_dt()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};