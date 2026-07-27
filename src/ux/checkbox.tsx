import { type JSX } from "solid-js";

type CheckboxProps = {
    checked?: boolean;
    onChange?: (checked: boolean) => void;
    class?: string;
    children?: JSX.Element;
    checkboxHW: string;
    pointerHW: string;
};

export default function Checkbox(props: CheckboxProps) {
    return (
        <label
            class={`group inline-flex cursor-pointer select-none items-center gap-2 ${props.class ?? ""}`}
        >
            <div class="relative flex items-center justify-center">
                <input
                    type="checkbox"
                    class="peer sr-only"
                    checked={props.checked}
                    onChange={(e) => props.onChange?.(e.currentTarget.checked)}
                />

                <div class={`${props.checkboxHW} rounded-full bg-base-300 transition-all duration-300 ease-out peer-checked:bg-lime-300 peer-focus-visible:ring-2 peer-focus-visible:ring-lime-300 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-base-100 group-active:scale-90`} />

                <svg
                    class={` ${props.pointerHW} pointer-events-none absolute scale-50 opacity-0 transition-all duration-300 ease-out peer-checked:scale-100 peer-checked:opacity-100`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    style={{ color: "#0f172a" }}
                >
                    <polyline points="20 6 9 17 4 12" />
                </svg>
            </div>

            {props.children}
        </label>
    );
}