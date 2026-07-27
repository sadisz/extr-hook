import { type JSX, createUniqueId } from "solid-js";
import { ChevronDown } from "lucide-solid";

type Props = {
    title: string;
    checked?: boolean;
    disabled?: boolean;
    onChange?: (value: boolean) => void;
    children?: JSX.Element;
    icon?: JSX.Element;
};

const DropdownMenu = (props: Props) => {
    const id = createUniqueId();

    return (
        <div class="flex flex-col">

            <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between px-3 py-2.5 cursor-pointer"
                    onClick={() => props.onChange?.(!props.checked)}
                >
                    <div class="flex items-center gap-3 text-base-content/80 font-medium text-sm">
                        <span>{props.icon}</span>
                        <span>{props.title}</span>
                    </div>
                    <ChevronDown
                        class="h-4 w-4 shrink-0 text-base-content/50 transition-all duration-300 ease-in-out group-hover:text-base-content"
                        classList={{
                            "rotate-180": !!props.checked,
                        }}
                    />
                </div>
            </div>

            <div
                id={id}
                aria-hidden={!props.checked}
                class="grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-in-out"
                classList={{
                    "grid-rows-[1fr] opacity-100": !!props.checked,
                    "grid-rows-[0fr] opacity-0": !props.checked,
                }}
            >
                <div
                    class="min-h-0 transition-all duration-300 ml-2"
                >
                    {props.children}
                </div>
            </div>
        </div>
    );
};

export default DropdownMenu;