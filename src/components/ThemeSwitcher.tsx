import { Moon, Sun } from "lucide-solid";
import { createSignal, onMount, mergeProps } from "solid-js";

// Global state kept outside the component so Desktop/Mobile stay synced
const [theme, setTheme] = createSignal(localStorage.getItem("theme") || "light");

const ThemeSwitcher = (props: any) => {
    const merged = mergeProps({ stylex: "hz" }, props);

    onMount(() => {
        document.documentElement.setAttribute("data-theme", theme());
    });

    const toggleTheme = (nextTheme: string) => {
    setTheme(nextTheme);

    requestAnimationFrame(() => {
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem("theme", nextTheme);
    });
};

    return (
        <div
            class={`relative shadow-xs inline-flex p-1 bg-theme-cs rounded-full ${merged.stylex === "vc" ? "flex-col" : "flex-row"
                }`}
        >
            {/* Background Slider - Driven by SolidJS state instead of Tailwind peer classes */}
            <div
                class="absolute bg-linear-to-r from-lime-200 to-lime-300 rounded-full shadow-sm transition-transform duration-150 ease-out active:scale-95 active:shadow-none z-0"
                classList={{
                    "left-1 right-1 top-1 h-8": merged.stylex === "vc",
                    "top-1 bottom-1 left-1 w-9": merged.stylex !== "vc",

                    "translate-y-full":
                        theme() === "dark" && merged.stylex === "vc",

                    "translate-x-full":
                        theme() === "dark" && merged.stylex !== "vc",
                }}
            ></div>

            {/* Light Theme Toggle (Input Nested Inside Label) */}
            <label
                class={`relative z-10 flex items-center justify-center w-9 h-8 cursor-pointer transition-colors duration-300 ${theme() === "light" ? "text-base-content" : "text-base-content/50"
                    }`}
                aria-label="Light Theme"
            >
                <input
                    type="radio"
                    class="sr-only"
                    checked={theme() === "light"}
                    onChange={() => toggleTheme("light")}
                />
                <Sun class="w-4 h-4" />
            </label>

            {/* Dark Theme Toggle (Input Nested Inside Label) */}
            <label
                class={`relative z-10 flex items-center justify-center w-9 h-8 cursor-pointer transition-colors duration-300 ${theme() === "dark" ? "text-indicator-content" : "text-base-content/50"
                    }`}
                aria-label="Dark Theme"
            >
                <input
                    type="radio"
                    class="sr-only"
                    checked={theme() === "dark"}
                    onChange={() => toggleTheme("dark")}
                />
                <Moon class="w-4 h-4" />
            </label>
        </div>
    );
};

export default ThemeSwitcher;