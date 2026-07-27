import { createEffect, createSignal, For, Match, onCleanup, onMount, Switch } from "solid-js";
import { useParams } from "@solidjs/router";
import { Portal } from "solid-js/web";
import { useHook } from "../../context/HookProvider";
import { GalleryThumbnails, GalleryVerticalEnd, Layers2, LayoutGrid, TvMinimal } from "lucide-solid";
import Dock_Mobile from "../../ux/dock_mobile";
import { ZProvider } from "./ZContext";
import Stock from "./stock";
import Sells from "./sells";
import SharedSells from "./shared_sells";
import Overview from "./overview";

const Z = () => {
    const { productsData } = useHook();
    const params = useParams();

    const product = productsData().find((p) => p.sid === params.xid);

    const parsed: {
        name: string;
        description: string;
        product_sid: string;
        full: boolean;
        shared: boolean;
        vip: boolean;
        price_full: string;
        price_shared: string;
        price_vip: string;
        price_tv: string;
        max_profiles: number;
    } | null = (() => {
        if (!product) return null;

        const data = JSON.parse(product.data);

        const full = data.packages?.find((p: any) => p.name === "Full");
        const shared = data.packages?.find((p: any) => p.name === "Shared");
        const vip = data.packages?.find((p: any) => p.name === "VIP");

        return {
            name: data.name ?? "",
            description: data.description ?? "",
            product_sid: product.sid,
            full: !!full?.enabled,
            shared: !!shared?.enabled,
            vip: !!vip?.enabled,
            max_profiles: shared?.enabled ? (shared.maxProfile ?? 0) : 0,
            price_full: full?.price ?? "",
            price_shared: shared?.price ?? "",
            price_tv: shared?.tv_price ?? "",
            price_vip: vip?.price ?? "",
        };
    })();

    createEffect(() => {
        console.log("Parsed product data:", parsed);
    });


    if (!parsed) {
        return <>Product not found.</>;
    }

    const overview = () =>  <LayoutGrid class="w-4 h-4" />;
    const stock = () => <Layers2 class="w-4 h-4" />;
    const full = () => <GalleryThumbnails class="w-4 h-4" />;
    const shared = () => <GalleryVerticalEnd class="w-4 h-4" />;
    const vip = () => <TvMinimal class="w-4 h-4" />;

    const menu = [
        {
            label: "Overview",
            icon: overview,
        },
        {
            label: "Stock",
            icon: stock,
        },
        parsed.full && {
            label: "Full",
            icon: full,
        },
        parsed.shared && {
            label: "Shared",
            icon: shared,
        },
        parsed.vip && {
            label: "VIP",
            icon: vip,
        },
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
            <ZProvider prod_data={parsed}>
                <Switch>
                    <Match when={currMenu() === "Overview"}>
                        <Overview profile_count={parsed.max_profiles} />
                    </Match>
                    <Match when={currMenu() === "Stock"}>
                        <Stock price={parsed.price_shared} profile_count={parsed.max_profiles} />
                    </Match>

                    <Match when={currMenu() === "Full"}>
                        <Sells type="Full" />
                    </Match>

                    <Match when={currMenu() === "Shared"}>
                        <SharedSells 
                        profile_count={parsed.max_profiles}
                        price_tv={parsed.price_tv}
                        price={parsed.price_shared}
                        />
                    </Match>

                    <Match when={currMenu() === "VIP"}>
                        <Sells type="VIP" />
                    </Match>
                </Switch>
            </ZProvider>
        </>
    );
};

export default Z;