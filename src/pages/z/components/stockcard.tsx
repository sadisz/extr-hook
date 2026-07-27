import {
    CircleCheckBig,
    CircleOff,
    Clock4,
    Pen,
    Tag,
    Trash,
} from "lucide-solid";
import { Show } from "solid-js";
import FadeBox from "./fadebox";

type StockCardProps = {
    uid: number;
    email: string;
    pass: string;
    name: string;
    country: string;
    phone: string;
    status: string;
    paymentMethod: string;
    paymentDetails: string;
    createDate: string;
    nextPayDate: string;
    pwcr: number;
    req_by: string;
    onDelete?: (uid: number) => void;
    onEdit?: (uid: number) => void;
    onCreateSell?: (uid: number) => void;
};

const StockCard = (props: StockCardProps) => {


    const pm = () => props.paymentMethod || "Others";
    const phn = () => props.phone || "None";
    const next_pd = () => props.nextPayDate || "None";

    return (
        <div class="rounded-box h-89 border border-base-content/5 rounded-xl flex flex-col gap-3 bg-base-100 transition-all overflow-hidden w-full">
            <div class="card-body px-3.5 py-2.5">
                <div class="flex items-center justify-between my-1">
                    <div class="flex flex-row gap-1">

                        <div
                            class="mr-1 select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center"
                            classList={{
                                "bg-orange-200 text-orange-800": props.status === "Sold",
                                "bg-taupe-300 text-taupe-800": props.status === "Hold",
                                "bg-lime-200 text-lime-800": props.status === "Pre-Sell",
                                "bg-red-200 text-red-800": props.status === "Cancelled",
                                "bg-green-200 text-green-800": props.status === "Available",
                            }}
                        >
                            {props.status}
                        </div>

                        <Show when={props.pwcr === 1}>
                            <div class="tooltip tooltip-right tooltip-start">
                                <div class="tooltip-content flex items-center">
                                    <span class="text-2xs">
                                        {props.req_by.length > 28
                                            ? props.req_by.slice(0, 28) + "…"
                                            : props.req_by}
                                    </span>
                                </div>

                                <div class="mr-1 font-medium select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-mono bg-red-400/20">
                                    PWCR
                                </div>
                            </div>
                        </Show>

                    </div>

                    <div class="flex gap-2">
                        <button
                            class="btn btn-sm btn-circle btn-ghost bg-base-200"
                            onClick={() => props.onDelete && props.onDelete(props.uid)}
                        >
                            <Trash class="h-4 w-4" />
                        </button>

                        <button
                            class="btn btn-sm btn-circle btn-ghost bg-base-200"
                            onClick={() => props.onEdit && props.onEdit(props.uid)}
                        >
                            <Pen class="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-x-4 gap-y-4">
                    <div class="flex flex-col" tabIndex={0}>
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Email
                        </span>
                        <FadeBox text={props.email} />
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Password
                        </span>
                        <FadeBox text={props.pass} />
                    </div>

                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Name
                        </span>
                        <FadeBox text={props.name} />
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Country
                        </span>
                        <FadeBox text={props.country} />
                    </div>

                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            PM ({pm()})
                        </span>
                        <FadeBox text={props.paymentDetails} />
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Phone
                        </span>
                        <FadeBox text={phn()} />
                    </div>

                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Created
                        </span>
                        <span class="text-[15px]">{props.createDate}</span>
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Next Payment
                        </span>
                        <span class="text-[15px]">{next_pd()}</span>
                    </div>
                </div>

                <div class="my-1">
                    <Show
                        when={
                            props.status === "Available"
                        }
                        fallback={
                            <button
                                class="btn btn-disabled rounded-full btn-ghost flex items-center w-full"
                                classList={{
                                    "bg-orange-200 text-orange-800": props.status === "Sold",
                                    "bg-taupe-300 text-taupe-800": props.status === "Hold",
                                    "bg-lime-200 text-lime-800": props.status === "Pre-Sell",
                                    "bg-red-200 text-red-800": props.status === "Cancelled",
                                }}
                            >
                                <Show when={props.status === "Sold"}>
                                    <CircleCheckBig class="h-4 w-4" />
                                </Show>

                                <Show when={props.status === "Hold"}>
                                    <Clock4 class="h-4 w-4" />
                                </Show>

                                <Show when={props.status === "Cancelled"}>
                                    <CircleOff class="h-4 w-4" />
                                </Show>

                                {props.status}
                            </button>
                        }
                    >
                        <button
                            class="btn btn-ghost rounded-full btn-block bg-green-200 text-green-800"
                            onClick={() => props.onCreateSell && props.onCreateSell(props.uid)}
                        >
                            <Tag class="h-4 w-4" />
                            Create Sell
                        </button>
                    </Show>
                </div>
            </div>
        </div>
    );
};

export default StockCard;