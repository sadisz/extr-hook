import { createSignal, For, Match, onCleanup, onMount, Switch } from "solid-js";
import { Portal } from "solid-js/web";
import { useHook } from "../../context/HookProvider";
import Dock_Mobile from "../../ux/dock_mobile";
import { LayoutGrid, RotateCcw } from "lucide-solid";
import NewOrders from "./new";
import RenewOrders from "./renew";

const Orders = () => {


    const norders = () => <LayoutGrid class="w-4 h-4" />;
    const rorders = () => <RotateCcw class="w-4 h-4" />;

    const menu = [
        {
            label: "New Orders",
            icon: norders,
        },
        {
            label: "Renew Orders",
            icon: rorders,
        }
    ].filter(Boolean) as {
        label: string;
        icon: any;
    }[];

    const [currMenu, setCurrMenu] = createSignal(menu[0].label);

    const { setDockPadding } = useHook();

    onMount(() => setDockPadding(true));

    onCleanup(() => setDockPadding(false));

    return (
        <>

            <Portal mount={document.getElementById("m-root")!}>
                <Dock_Mobile>
                    <div class="grid w-full md:hidden h-full gap-2 items-center" style={{ "grid-template-columns": `repeat(${menu.length}, minmax(0, 1fr))` }}>
                        <For each={menu}>
                            {(item) => (
                                <button
                                    onClick={() => setCurrMenu(item.label)}
                                    class="flex flex-col items-center justify-center rounded-full gap-1 text-xs sm:text-sm font-medium h-full text-center"
                                    classList={{
                                        "bg-linear-to-r from-lime-200 to-lime-300 text-gray-800": currMenu() === item.label,
                                    }}>
                                    <span>{item.icon()}</span>
                                    <span class="truncate w-full px-1">
                                        {item.label}
                                    </span>
                                </button>
                            )}
                        </For>
                    </div>
                </Dock_Mobile>
            </Portal>
            <Portal mount={document.getElementById("top_menu")!}>




                <div class="flex gap-3 overflow-x-auto scrollbar-none px-1 py-2">
                    <For each={menu}>
                        {(item) => (
                            <button
                                onClick={() => setCurrMenu(item.label)}
                                class="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
                                classList={{
                                    "bg-linear-to-r from-lime-200 to-lime-300 text-gray-800": currMenu() === item.label,
                                    "bg-theme-cs shadow-xs": currMenu() !== item.label,
                                }}>
                                <span>{item.icon()}</span>
                                <span class="font-medium whitespace-nowrap">
                                    {item.label}
                                </span>
                            </button>
                        )}
                    </For>
                </div>
            </Portal>

                <Switch>
                    <Match when={currMenu() === "New Orders"}>
                        <NewOrders />
                    </Match>
                    <Match when={currMenu() === "Renew Orders"}>
                        <RenewOrders />
                    </Match>
                </Switch>

        </>
    );
};

export default Orders;