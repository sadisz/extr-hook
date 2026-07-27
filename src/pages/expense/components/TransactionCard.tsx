import { type JSX } from "solid-js";
import { PenLine, Trash, TrendingDown, TrendingUp } from "lucide-solid";

const TransactionCard = (props: {
    uid: string,
    type: string,
    title: string,
    amount: number,
    date: string,
    category: string,
    onEdit?: (uid: string) => void,
    onDelete?: (uid: string) => void,
    style?: JSX.CSSProperties
}) => {
    return (
        <div
            style={props.style}
            class="border border-base-content/5 rounded-xl p-4 flex flex-col gap-3 bg-base-100 transition-all overflow-hidden w-full h-45 shrink-0 box-border"
        >
            <div class="flex items-center justify-between">
                <div>
                    {props.type === 'income' ? (
                        <div class="flex items-center gap-2.5 font-medium font-sans text-md">
                            <TrendingUp class='text-green-700 h-4 w-4' />
                            Income
                        </div>
                    ) : (
                        <div class="flex items-center gap-2.5 font-medium font-sans text-md">
                            <TrendingDown class='text-red-700 h-4 w-4' />
                            Expense
                        </div>
                    )}
                </div>

                <div class="flex gap-2">
                    <div class="flex items-center bg-base-100 shadow-2xs rounded-full border border-base-content/3">
                        <div class="p-2.5 rounded-full transition-colors duration-150 cursor-pointer select-none hover:bg-base-content/8 active:bg-base-content/16"
                            onClick={() => props.onEdit && props.onEdit(props.uid)}>
                            <PenLine class='h-4 w-4' />
                        </div>
                    </div>
                    <div class="flex items-center bg-base-100 shadow-2xs rounded-full border border-base-content/3">
                        <div class="p-2.5 rounded-full transition-colors duration-150 cursor-pointer select-none hover:bg-base-content/8 active:bg-base-content/16"
                            onClick={() => props.onDelete && props.onDelete(props.uid)}>
                            <Trash class='h-4 w-4' />
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-1.5 pt-1">
                <span class="text-lg font-medium text-base-content/90">
                    {props.title}
                </span>
                <span class="text-sm text-base-content/70">
                    {props.category}
                </span>

            </div>
            <div class="flex flex-row justify-between items-center">
                <span class="text-sm font-medium text-base-content/70">
                    {props.date}
                </span>
                <span class={`text-2xl font-bold ${props.type === 'income' ? 'text-green-700' : 'text-red-700'}`}>
                   ৳ {props.amount}
                </span>
            </div>
        </div>
    );
}

export default TransactionCard;