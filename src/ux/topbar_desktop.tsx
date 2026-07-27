import { A, useLocation } from "@solidjs/router";
import ThemeSwitcher from "../components/ThemeSwitcher";
import { useHook } from "../context/HookProvider";
import { Show } from "solid-js";

const Topbar_Desktop = () => {


    const location = useLocation();

    const { menu_expense } = useHook();


    return (
        <div class="fixed hidden md:grid h-17 items-center
    grid-cols-[1fr_auto_1fr]
    z-40 bg-theme-cs-content
    top-0 left-68 right-0 2xl:left-100 2xl:right-32">

            <div class="flex items-center">

            </div>

            <div class="flex items-center justify-center gap-2">
                <div id="top_menu" class="flex items-center gap-2">
                    <Show when={location.pathname.startsWith("/e")}>
                        {menu_expense().map((item) => (
                            <A href={`/e/${item.menu}`} class={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${location.pathname.endsWith(item.menu) ? "bg-linear-to-r from-lime-200 to-lime-300 text-gray-800" : "bg-theme-cs shadow-xs"}`}>
                                {item.icon()} {item.menu ? item.menu.charAt(0).toUpperCase() + item.menu.slice(1) : ''}
                            </A>
                        ))}
                    </Show>
                </div>
            </div>
            <div class="flex items-center justify-end mr-4 2xl:mr-0">
                <ThemeSwitcher />
            </div>
        </div>
    );
};

export default Topbar_Desktop;