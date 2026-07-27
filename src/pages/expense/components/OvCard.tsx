import { ArrowDown, ArrowUp, IterationCw } from "lucide-solid";

type OvCardProps = {
    title: string;
    type: "I" | "E" | "N";
    symbol?: string;
    value: string;
    lastMonthValue?: string;
    change: string;
    changeType: "U" | "D" | "N";
    icon: any;
};

const OvCard = (props: OvCardProps) => {
    return (
        <div class="border border-base-content/5 rounded-xl p-4 flex flex-col bg-base-100 h-40">
            <div class="flex justify-between">
                <span class="text-base font-semibold text-base-content/80">
                    {props.title}
                </span>

                <div class="p-3 rounded-full bg-lime-400/20">
                    {props.icon}
                </div>
            </div>

            <div class="flex-1 flex items-center">
                <span class="text-2xl font-semibold text-base-content/90">
                    {props.symbol}{props.value}
                </span>
                <div class={`flex items-center rounded-box text-xs px-2 py-1 gap-0.5 font-semibold`} classList={{ "text-green-700": props.changeType === "U" && props.type === "I" || props.changeType === "D" && props.type === "E", "text-red-700": props.changeType === "U" && props.type === "E" || props.changeType === "D" && props.type === "I", "text-base-content/50": props.changeType === "N" }}>
                    {props.changeType === "U" ? <ArrowUp class="h-3 w-3" /> : props.changeType === "D" ? <ArrowDown class="h-3 w-3" /> : <IterationCw class="w-4 h-4" />}
                    {props.changeType === "N" ? "" + props.change : props.changeType === "U" ? "+" + props.change : "-" + props.change}
                </div>
            </div>
            <span class="text-sm text-base-content/60 mt-0.5">vs. {props.symbol}{props.lastMonthValue} last month</span>
        </div>
    );
};

export default OvCard;