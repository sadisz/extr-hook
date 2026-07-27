import type { JSX } from "solid-js";

const LButton = (props: {
    txd: string;
    onClick: () => void;
    loading: boolean;
    icon?: JSX.Element;
    class?: string;
}) => {
    return (
        <button
            class={`btn group w-full rounded-lg border border-base-content/5 bg-base-100 font-satoshi text-base-content/80 shadow-none hover:bg-base-300 active:bg-base-300 disabled:text-base-content/30 ${props.class || ''}`}
            onClick={(e) => {
                e.stopPropagation();
                props.onClick?.();
            }}
        >
            {props.loading ? (
                <span class="loading loading-spinner text-lime-500"></span>
            ) : (
                <div class="flex items-center gap-2">
                    {props.icon && <span>{props.icon}</span>}
                    {props.txd}
                </div>
            )}
        </button>
    );
};

export default LButton;