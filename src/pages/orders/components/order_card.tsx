import type { Component } from "solid-js";
import { ShoppingBag, Trash } from "lucide-solid";
import FadeBox from "../../z/components/fadebox";

export const toBDTime = (utcStr: string): string => {
    const iso = utcStr.replace(" ", "T") + "Z";

    const d = new Date(iso);

    const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Dhaka",
        hour12: true,
        hour: "numeric",
        minute: "2-digit",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    };

    return new Intl.DateTimeFormat("en-US", options).format(d);
}

export type OrderCardProps = {
    order_status: string;
    paymentStatus: string;
    trxID?: string;
    msisdn?: string;
    totalItems: string;
    totalAmount: string;
    paidAmount?: string;
    orderDate: string;
    product_name: string;
    cs_name?: string;
    orderDetails: () => void;
    deleteOrder: () => void;
};

const OrderCard: Component<OrderCardProps> = (props) => {
    let ref!: HTMLDivElement;

    return (
        <div
            ref={ref}
            class="border border-base-content/5 rounded-xl p-4 flex flex-col gap-3 bg-base-100 transition-all overflow-hidden w-full h-92 shrink-0 box-border"
        >

            <div class="flex items-center justify-between">
                <div class="flex gap-1">
                    <span class="text-xs font-mono font-bold bg-lime-300/20 px-2 py-0.5 rounded-box border border-base-content/5 flex items-center">
                        {
                            props.order_status.charAt(0).toUpperCase() +
                            props.order_status.slice(1)
                        }
                    </span>

                    <span class="text-xs font-mono font-bold bg-lime-300/20 px-2 py-0.5 rounded-box border border-base-content/5 flex items-center">
                        {
                            props.paymentStatus.charAt(0).toUpperCase() +
                            props.paymentStatus.slice(1)
                        }
                    </span>

                </div>

                <div class="flex gap-2">
                    <button
                        class="btn btn-sm btn-circle btn-ghost bg-base-200"
                        onClick={props.deleteOrder}
                    >
                        <Trash class="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-2 gap-x-4 gap-y-4">
                <div class="flex flex-col" tabIndex={0}>
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Product
                    </span>
                    <FadeBox text={props.product_name ?? "Unknown Product"} />
                </div>

                <div class="flex flex-col items-end">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        TrxID
                    </span>
                    <FadeBox text={props.trxID || "N/A"} />
                </div>

                <div class="flex flex-col">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Customer
                    </span>
                    <FadeBox text={props.cs_name || "N/A"} />
                </div>

                <div class="flex flex-col items-end">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Payer MSISDN
                    </span>
                    <FadeBox text={props.msisdn || "N/A"} />
                </div>

                <div class="flex flex-col">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Total Items
                    </span>
                    <FadeBox text={props.totalItems} />
                </div>

                <div class="flex flex-col items-end">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Total Amount
                    </span>
                    <FadeBox text={props.totalAmount} />
                </div>

                <div class="flex flex-col">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Paid Amount
                    </span>
                    <span class="text-[15px]">
                        {props.paidAmount || "N/A"}
                    </span>
                </div>

                <div class="flex flex-col items-end">
                    <span class="flex-1 text-base-content/60 text-[14px] select-none">
                        Order Date
                    </span>
                    <FadeBox text={toBDTime(props.orderDate)} />
                </div>
            </div>

            <div class="my-1">
                <div class="my-1">
                    <button
                        class="btn flex items-center rounded-full w-full bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 border-none"
                        onClick={props.orderDetails}
                    >
                        <ShoppingBag class="h-4 w-4" />
                        Order Details
                    </button>
                </div>
            </div>

        </div>
    );
};

export default OrderCard;