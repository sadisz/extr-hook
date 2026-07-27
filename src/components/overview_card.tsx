import type { JSX } from "solid-js";

type OverViewCardProps = {
    title: string;
    value: string | number;
    icon: JSX.Element;
    color?: string;
    onClick?: () => void;
};

const OverViewcard = (props: OverViewCardProps) => {
    return (
        <div
            onClick={props.onClick}
            class="relative h-38 overflow-hidden rounded-xl border border-base-content/5 bg-base-100 p-5"
        >

            <div class="relative flex h-full flex-col">

                {/* Header */}
                <div class="flex items-start justify-between">
                    <div>

                        <h3 class="mt-1 text-md font-bold text-base-content/70">
                            {props.title}
                        </h3>
                    </div>

                    <div
                        class="flex h-14 w-14 items-center justify-center rounded-full"
                        classList={{
                            [props.color ?? ""]: !!props.color,
                        }}
                    >
                        {props.icon}
                    </div>
                </div>

                {/* Value */}
                <div class="flex flex-1 items-center">
                    <span class="font-mono text-2xl font-bold text-base-content/90 tracking-tight">
                        {props.value}
                    </span>
                </div>

                

            </div>
        </div>
    );
};

export default OverViewcard;