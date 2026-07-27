import { A } from "@solidjs/router";
import axios from "axios";
import { Bolt, CircleAlert, LayoutGrid, LogOut, ShoppingBag, UserRound, Wallet } from "lucide-solid";
import { createSignal, For, Show, type Component } from "solid-js";
import { Portal } from "solid-js/web";

// Icon components - removed group-hover:scale-110 and transition classes
const ProductsIcon = () => <LayoutGrid class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;
const OrdersIcon = () => <ShoppingBag class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;
const CustomersIcon = () => <UserRound class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;
const ExpensesIcon = () => <Wallet class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;
const SettingsIcon = () => <Bolt class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;
const SignOutIcon = () => <LogOut class="w-4 h-4 md:w-5 md:h-5 shrink-0" />;

// Navigation definitions organized by logical sections 
const Sidebar_Desktop2: Component = () => {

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
            const response = await axios.post("/api/conf.php?k=revoke", {}, {
                withCredentials: true
            });

            if (response.data.status) {
                setTimeout(() => window.location.reload(), 500);
            } else {
                showToast("Unable to revoke sessions.");
            }
        } catch (err: any) {
            showToast("Unable to revoke sessions.");
        }
    };

    const MAIN_TABS = [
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
        /* Root layout preserved EXACTLY as requested */
        <div class="top-0 2xl:left-32 left-0 fixed overflow-y-auto h-screen hidden md:flex flex-col justify-between w-68">

            <Portal mount={document.getElementById("m-root")!}>
                <Show when={showError()}>
                    <div class="toast toast-bottom toast-end z-100">
                        {/* Themed Alert */}
                        <div class="alert bg-base-300 text-base-content border-0 shadow-lg">
                            <CircleAlert class="h-5 w-5 shrink-0 text-error" />
                            <span>{error()}</span>
                        </div>
                    </div>
                </Show>
            </Portal>

            <div class="flex flex-col w-full">
                {/* Brand / Logo Header */}
                <div class="flex items-center justify-between h-18 px-5 mt-2 mb-4">
                    <div class="flex items-center gap-3">

                        {/* Static brand colors retained */}
                        <div
                            class="w-9 h-9 bg-linear-to-r from-lime-200 to-lime-300 rounded-md flex items-center justify-center btn btn-ghost p-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5039 2.00098L3.50391 12.001L6.58724 15.0843L19.6673 2.00098H13.5039ZM13.4985 11.1989L8.12328 16.6199L13.4956 21.9998H19.6842L14.2975 16.5999L19.6856 11.1998L13.4985 11.1989Z"></path></svg>
                        </div>

                        <div class="flex flex-col gap-1">
                            <div class="flex items-center gap-1">
                                <span class="font-bold text-base text-base-content tracking-tight leading-none">HOOK</span>
                            </div>
                            <span class="text-[11px] font-medium text-base-content/50 tracking-wider">PRO</span>
                        </div>
                    </div>
                </div>

                {/* Navigation Sections */}
                <div class="px-3 flex flex-col space-y-6">

                    {/* Primary Navigation */}
                    <div class="flex flex-col space-y-1">
                        <div class="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-base-content/50">
                            Main Menu
                        </div>
                        <For each={MAIN_TABS}>
                            {(tab) => (
                                <A
                                    href={tab.href}
                                    activeClass="is-active"
                                    class="group relative flex items-center justify-between px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm text-base-content/70 transition-all duration-200 hover:bg-base-200 hover:text-base-content [.is-active]:bg-lime-500/10 [.is-active]:text-base-content [.is-active]:font-semibold [.is-active]:shadow-2xs"
                                >
                                    <div class="flex items-center gap-3">
                                        <span class="text-base-content/40 transition-colors duration-200 group-hover:text-base-content/80 group-[.is-active]:text-base-content">
                                            {tab.icon()}
                                        </span>
                                        <span>{tab.label}</span>
                                    </div>
                                </A>
                            )}
                        </For>
                    </div>

                    {/* System Navigation */}
                    <div class="flex flex-col space-y-1">
                        <div class="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-base-content/50">
                            System
                        </div>
                        <For each={SYSTEM_TABS}>
                            {(tab) => (
                                <A
                                    href={tab.href}
                                    activeClass="is-active"
                                    class="group relative flex items-center justify-between px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm text-base-content/70 transition-all duration-200 hover:bg-base-200 hover:text-base-content [.is-active]:bg-lime-500/10 [.is-active]:text-base-content [.is-active]:font-semibold [.is-active]:shadow-2xs"
                                >
                                    <div class="flex items-center gap-3">
                                        <span class="text-base-content/40 transition-colors duration-200 group-hover:text-base-content/80 group-[.is-active]:text-base-content">
                                            {tab.icon()}
                                        </span>
                                        <span>{tab.label}</span>
                                    </div>
                                </A>
                            )}
                        </For>
                    </div>

                </div>
            </div>

            {/* Footer / User Profile & Actions */}
            <div class="p-3 mt-auto flex flex-col gap-2">

                {/* Bottom Actions (Sign Out) */}
                <div class="pt-1 flex flex-col">
                    <For each={BOTTOM_ACTIONS}>
                        {(tab) => (
                            <button
                                type="button"
                                onClick={tab.onClick}
                                class={`w-full group relative flex items-center gap-3 px-3.5 py-2 rounded-xl cursor-pointer font-medium text-sm transition-all duration-200 ${tab.isDestructive
                                    ? "text-base-content/60 hover:bg-error/15 hover:text-error"
                                    : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                                    }`}
                            >
                                <span
                                    class={`transition-colors duration-200 ${tab.isDestructive
                                        ? "text-base-content/40 group-hover:text-error"
                                        : "text-base-content/40 group-hover:text-base-content/80"
                                        }`}
                                >
                                    {tab.icon()}
                                </span>

                                <span>{tab.label}</span>
                            </button>
                        )}
                    </For>
                </div>

            </div>

        </div>
    );
};

export default Sidebar_Desktop2;