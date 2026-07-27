import { UserRound } from "lucide-solid";
import { Show } from "solid-js";


type OrdersDTCardProps = {
    type: string;
    email: string;
    pname?: string;
    platform: string;
    price: string;
    duration: string;
    expDate: string;
    tv?: boolean;
};

const OrdersDTCard = (props: OrdersDTCardProps) => {

    return (

        <div class="border border-base-content/5 rounded-xl flex flex-col gap-3 bg-base-100 transition-all overflow-hidden w-full shrink-0 box-border">

            <div class="p-4 border-b border-base-content/3 flex items-center justify-between bg-base-100">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                    <div class="shrink-0 w-8 h-8 rounded-full bg-base-200/80 flex items-center justify-center">
                        <UserRound class="w-4 h-4" />
                    </div>

                    <h3 class="flex-1 min-w-0 truncate text-sm font-medium">
                        {props.email}
                    </h3>
                </div>

                <span class="ml-3 shrink-0 inline-flex items-center text-[11px] font-semibold tracking-wide uppercase text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100/50">
                    {props.type === "Pro" ? "VIP" : props.type}
                </span>
            </div>


            <div class="px-2.5 text-sm flex flex-col gap-0.5 mb-2.5">

                <Show when={props.pname}>
                    <div class="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-gray-50/80 transition-colors duration-150">
                        <span class="text-base-content/60 shrink-0">Profile Name</span>
                        <span class="ml-auto min-w-0 max-w-[60%] truncate text-right text-sm font-medium">
                            {props.pname}
                        </span>
                    </div>
                </Show>
                <Show when={props.tv}>
                    <div class="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-gray-50/80 transition-colors duration-150">
                        <span class="text-base-content/60 shrink-0">TV Included</span>
                        <span class="ml-auto min-w-0 max-w-[60%] truncate text-right text-sm font-medium">
                            {props.tv ? "Yes" : "No"}
                        </span>
                    </div>
                </Show>
                <div class="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-gray-50/80 transition-colors duration-150">
                    <span class="text-base-content/60 shrink-0">Platform</span>
                    <span class="ml-auto min-w-0 max-w-[60%] truncate text-right text-sm font-medium">
                        {props.platform}
                    </span>
                </div>

                <div class="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-gray-50/80 transition-colors duration-150">
                    <span class="text-base-content/60 shrink-0">Price</span>
                    <span class="ml-auto min-w-0 max-w-[60%] truncate text-right text-sm font-medium">
                        {"৳ " + props.price}
                    </span>
                </div>

                <div class="flex items-center gap-4 px-3 py-2.5 rounded-lg hover:bg-gray-50/80 transition-colors duration-150">
                    <span class="text-base-content/60 shrink-0">Duration</span>
                    <span class="ml-auto min-w-0 max-w-[60%] truncate text-right text-sm font-medium">
                        {props.duration+" Months"}
                    </span>
                </div>

                <div class="flex items-center gap-4 px-3 py-3 mt-1.5 rounded-xl bg-base-200/60">
                    <span class="text-base-content/60 font-medium shrink-0">Expiration Date</span>
                    <span class="ml-auto min-w-0 max-w-[60%] truncate text-right font-semibold text-base-content/70">
                        {props.expDate}
                    </span>
                </div>
            </div>
        </div>

    );
};

export default OrdersDTCard;