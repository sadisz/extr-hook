import { createEffect, onCleanup, For, type Component, createSignal, Show } from "solid-js";
import { A } from "@solidjs/router";
import { Bolt, CircleAlert, LayoutGrid, LogOut, ShoppingBag, UserRound, Wallet } from "lucide-solid";
import { useHook } from "../context/HookProvider";
import axios from "axios";
import { Portal } from "solid-js/web";

const SidebarMobile: Component = () => {

    const [error, setError] = createSignal("");
    const [showError, setShowError] = createSignal(false);

    const showToast = (message: string, duration = 1500) => {
        setShowError(true);
        setError(message);

        setTimeout(() => {
            setShowError(false);
            setError("");
        }, duration);
    };

    const revokeSessions = async () => {
        try {
            const response = await axios.post(
                "/api/conf.php?k=revoke",
                {},
                {
                    withCredentials: true
                }
            );

            if (response.data.status) {
                setTimeout(() => window.location.reload(), 500);
            } else {
                showToast("Unable to revoke sessions.");
            }
        } catch {
            showToast("Unable to revoke sessions.");
        }
    };

    const { sidebarOpen, setSidebarOpen } = useHook();

    createEffect(() => {
        if (sidebarOpen()) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        onCleanup(() => {
            document.body.style.overflow = "";
        });
    });

    const ProductsIcon = () => <LayoutGrid class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;
    const OrdersIcon = () => <ShoppingBag class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;
    const CustomersIcon = () => <UserRound class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;
    const ExpensesIcon = () => <Wallet class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;
    const SettingsIcon = () => <Bolt class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;
    const SignOutIcon = () => <LogOut class="w-4 h-4 md:w-5 md:h-5 transition-transform duration-200 group-hover:scale-110 shrink-0" />;

    const TABS = [
        { href: "/p", icon: ProductsIcon, label: "Products" },
        { href: "/orders", icon: OrdersIcon, label: "Orders" },
        { href: "/c/", icon: CustomersIcon, label: "Customers" },
        { href: "/e", icon: ExpensesIcon, label: "Expenses" }
    ];

    const SYSTEM_TABS = [
        { href: "/settings", icon: SettingsIcon, label: "Settings" }
    ];

    const BOTTOM_ACTIONS = [
        {
            icon: SignOutIcon,
            label: "Sign Out",
            isDestructive: true,
            onClick: revokeSessions
        }
    ];

    return (
        <>
            <Portal mount={document.getElementById("m-root")!}>
                <Show when={showError()}>
                    <div class="toast toast-bottom toast-end z-100">
                        <div class="alert bg-base-300 text-base-content border-0 shadow-lg">
                            <CircleAlert class="h-5 w-5 shrink-0 text-error" />
                            <span>{error()}</span>
                        </div>
                    </div>
                </Show>
            </Portal>

            {/* Backdrop */}
            <div
                class={`fixed inset-0 bg-black/50 z-50 transition-all duration-300 ease-in-out`}
                classList={{
                    "opacity-100 pointer-events-auto": sidebarOpen(),
                    "opacity-0 pointer-events-none": !sidebarOpen()
                }}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Mobile Drawer */}
            <aside
                class={`fixed top-0 left-0 w-72 h-full bg-base-100 shadow-2xl z-70 transition-transform duration-300 ease-in-out flex flex-col justify-between border-r border-base-300 select-none ${sidebarOpen() ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div class="flex flex-col w-full overflow-hidden">
                    {/* Header / Brand */}
                    <div class="flex items-center justify-between h-18 px-5 mt-2 mb-2 shrink-0">
                        <div class="flex items-center gap-3">
                            {/* Restored to your original gradient and text-black for the logo */}
                            <div
                                class="w-9 h-9 bg-linear-to-r from-lime-200 to-lime-300 rounded-md flex items-center justify-center btn btn-ghost p-2"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M13.5039 2.00098L3.50391 12.001L6.58724 15.0843L19.6673 2.00098H13.5039ZM13.4985 11.1989L8.12328 16.6199L13.4956 21.9998H19.6842L14.2975 16.5999L19.6856 11.1998L13.4985 11.1989Z"></path>
                                </svg>
                            </div>

                            <div class="flex flex-col gap-1">
                                <div class="flex items-center gap-1">
                                    <span class="font-bold text-base text-base-content tracking-tight leading-none">HOOK</span>
                                </div>
                                <span class="text-[11px] font-medium text-base-content/50 tracking-wider">PRO</span>
                            </div>
                        </div>
                    </div>

                    {/* Main Scrollable Content */}
                    <div class="flex-1 overflow-y-auto px-3 py-4 flex flex-col space-y-6">

                        {/* Primary Links */}
                        <div class="flex flex-col space-y-1">
                            <div class="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-base-content/50">
                                Main Menu
                            </div>
                            <For each={TABS}>
                                {(xtab) => (
                                    <A
                                        href={xtab.href}
                                        activeClass="is-active"
                                        class="group relative flex items-center justify-between px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm text-base-content/70 transition-all duration-200 hover:bg-base-200 hover:text-base-content [.is-active]:bg-lime-500/10 [.is-active]:text-base-content [.is-active]:font-semibold [.is-active]:shadow-2xs"
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        <div class="flex items-center gap-3">
                                            {/* Restored active state to text-lime-400 */}
                                            <span class="text-base-content/40 transition-colors duration-200 group-hover:text-base-content/80 group-[.is-active]:text-base-content">
                                                {xtab.icon()}
                                            </span>
                                            <span>{xtab.label}</span>
                                        </div>
                                    </A>
                                )}
                            </For>
                        </div>

                        {/* Secondary Links */}
                        <div class="flex flex-col space-y-1">
                            <div class="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-base-content/50">
                                System
                            </div>
                            <For each={SYSTEM_TABS}>
                                {(xtab) => (
                                    <A
                                        href={xtab.href}
                                        activeClass="is-active"
                                        class="group relative flex items-center gap-3 px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm text-base-content/70 transition-all duration-200 hover:bg-base-200 hover:text-base-content [.is-active]:bg-lime-500/10 [.is-active]:text-base-content [.is-active]:font-semibold [.is-active]:shadow-2xs"
                                        onClick={() => setSidebarOpen(false)}
                                    >
                                        <span class="text-base-content/40 transition-colors duration-200 group-hover:text-base-content/80 group-[.is-active]:text-base-content">
                                            {xtab.icon()}
                                        </span>
                                        <span>{xtab.label}</span>
                                    </A>
                                )}
                            </For>
                        </div>
                    </div>
                </div>

                {/* Bottom Footer / Actions */}
                <div class="p-3 mt-auto flex flex-col gap-2 border-t border-base-200 shrink-0">
                    <div class="pt-1 flex flex-col">
                        <For each={BOTTOM_ACTIONS}>
                            {(xtab) => (
                                <button
                                    type="button"
                                    onClick={async () => {
                                        setSidebarOpen(false);
                                        await xtab.onClick();
                                    }}
                                    class={`w-full group relative flex items-center gap-3 px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm transition-all duration-200 ${xtab.isDestructive
                                        ? "text-base-content/60 hover:bg-error/15 hover:text-error"
                                        : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                                        }`}
                                >
                                    <span
                                        class={`transition-colors duration-200 ${xtab.isDestructive
                                            ? "text-base-content/40 group-hover:text-error"
                                            : "text-base-content/40 group-hover:text-base-content/80"
                                            }`}
                                    >
                                        {xtab.icon()}
                                    </span>
                                    <span>{xtab.label}</span>
                                </button>
                            )}
                        </For>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default SidebarMobile;