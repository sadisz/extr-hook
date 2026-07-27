import { createSignal, createEffect, onCleanup, type Component } from "solid-js";
import { Trash, Pen } from "lucide-solid"; // Assume using lucide-solid or equivalent icon library
import { useHook } from "../../../context/HookProvider";
import FadeBox from "./fadebox";


type SellsFullCardProps = {
    uid: string;
    email: string;
    pass: string;
    name: string;
    phone: string;
    platfrom: string;
    sold_pr: number;
    cs_token: string;
    exp_date: string;
    vip: boolean;
    onDelete: (uid: string) => void;
    onEdit: (uid: string) => void;
};

export const SellsFullCard: Component<SellsFullCardProps> = (props) => {
    // Wrap derived values in functions to maintain reactivity if props change
    const fx_date = () => props.exp_date ? props.exp_date.replace(" ", "T") + "Z" : "None";
    const phn = () => props.phone || "None";
    const expire_date = () => props.exp_date ? props.exp_date.split(" ")[0] : "None";

    const { customerData } = useHook();

    // Access customer reactive data through accessor functions
    const customer = () => customerData().find((c: any) => c.uid === Number(props.cs_token));
    const cs_name = () => customer() ? customer().name : "None";

    let ref: HTMLDivElement | undefined;

    

    const calculateTimeRemaining = () => {
        if (fx_date() === "None") {
            return { d: 0, h: 0, m: 0, isExpired: 0 };
        }
        const now = new Date().getTime();
        const target = new Date(fx_date()).getTime();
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

    const [ts, setTs] = createSignal(calculateTimeRemaining());

    createEffect(() => {
        setTs(calculateTimeRemaining());

        if (fx_date() === "None") return;

        const timer = setInterval(() => {
            setTs(calculateTimeRemaining());
        }, 60000);

        onCleanup(() => clearInterval(timer));
    });

    return (
        <div ref={ref} class="h-88 border border-base-content/5 rounded-xl flex flex-col gap-3 bg-base-100 transition-all overflow-hidden w-full">
            <div class="card-body px-3.5 py-2.5">

                <div class="flex items-center justify-between my-1">
                    <div class="flex">
                        <div>
                            <div
                                class="mr-1 select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center"
                                classList={{
                                    "bg-orange-200 text-orange-900": ts().isExpired === 1,
                                    "bg-red-200 text-red-900 font-bold": ts().isExpired === 2,
                                    "bg-blue-200 text-blue-900": ts().isExpired === 0,
                                }}
                            >
                                {fx_date() === "None" ? (
                                    "No Expire"
                                ) : ts().isExpired === 2 ? (
                                    "Expired"
                                ) : (
                                    <>
                                        {ts().d}D{" "}
                                        {ts().h}H{" "}
                                        {ts().m}M
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <button class="btn btn-sm btn-circle btn-ghost bg-base-200"
                            onClick={() => props.onDelete(props.uid)}
                        >
                            <Trash class="h-4 w-4" />
                        </button>
                        <button class="btn btn-sm btn-circle btn-ghost bg-base-200"
                            onClick={() => props.onEdit(props.uid)}
                        >
                            <Pen class="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-x-4 gap-y-4">
                    <div class="flex flex-col" tabIndex={0}>
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Email</span>
                        <FadeBox text={props.email} />
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Password</span>
                        <FadeBox text={props.pass} />
                    </div>
                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Name</span>
                        <FadeBox text={props.name} />
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Phone</span>
                        <FadeBox text={phn()} />
                    </div>
                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Sold Platform</span>
                        <FadeBox text={props.platfrom} />
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Sold Price</span>
                        <FadeBox text={`৳ ${String(props.sold_pr)}`} />
                    </div>
                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Customer Name</span>
                        <FadeBox text={cs_name()} />
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">Expire Date</span>
                        <span class="text-[15px]">{expire_date()}</span>
                    </div>
                </div>

                <div class="my-1">
                    <button
                        class="btn flex items-center rounded-full w-full font-semibold border-none"
                        classList={{
                            "bg-blue-200 text-blue-900": ts().isExpired === 0,
                            "bg-orange-200 text-orange-900": ts().isExpired === 1,
                            "bg-red-200 text-red-900": ts().isExpired === 2,
                            
                        }}

                        disabled
                    >
                        {props.vip ? "VIP" : "Full"} Account
                    </button>
                </div>
            </div>
        </div>
    );
};