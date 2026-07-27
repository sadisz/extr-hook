import {createMemo, For, type JSX } from "solid-js";
import { useZContext } from "./ZContext";
import OverViewcard from "../../components/overview_card";
import { Ban, CalendarClock, CalendarX2, Clock3, Crown, Grid2x2, Package, PackageCheck, PauseCircle, TvMinimal, UserCheck, Users } from "lucide-solid";
import { useParams } from "@solidjs/router";
import { useHook } from "../../context/HookProvider";

type OverviewProps = {
    profile_count: number;
};

const Overview = (props: OverviewProps) => {

    const { stockData, sells, proSells, sharedSells, profiles } = useZContext();


    const { productsData } = useHook();
    const params = useParams();

    const product = productsData().find((p) => p.sid === params.xid);

    const parsed: {
        full: boolean;
        shared: boolean;
        vip: boolean;
    } | null = (() => {
        if (!product) return null;

        const data = JSON.parse(product.data);

        const full = data.packages?.find((p: any) => p.name === "Full");
        const shared = data.packages?.find((p: any) => p.name === "Shared");
        const vip = data.packages?.find((p: any) => p.name === "VIP");

        return {
            full: !!full?.enabled,
            shared: !!shared?.enabled,
            vip: !!vip?.enabled,
        };
    })();





    const dashboardStats = createMemo(() => {
        const stocks = stockData() ?? [];
        const fullSells = sells() ?? [];
        const vipSells = proSells() ?? [];
        const shared = sharedSells() ?? [];
        const profs = profiles() ?? [];

        const maxProfiles = props.profile_count ?? 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const end = new Date(today);
        end.setDate(end.getDate() + 7);
        end.setHours(23, 59, 59, 999);

        const isExpired = (date?: string | null) => {
            if (!date) return false;
            return new Date(date) < today;
        };

        const isExpiring = (date?: string | null) => {
            if (!date) return false;
            const d = new Date(date);
            return d >= today && d <= end;
        };

        const countStatus = (arr: any[], status: string) =>
            arr.filter(i => i.status === status).length;

        // Stock
        const stockz = stocks.length;
        const stock_left = countStatus(stocks, "Available");
        const stock_sold = countStatus(stocks, "Sold");
        const stock_hold = countStatus(stocks, "Hold");
        const stock_cancel = countStatus(stocks, "Cancelled");

        // Full
        const full_sold = fullSells.length;
        const full_presell = stocks.filter(
            s => s.status === "Pre-Sell" && s.pm !== "Extra"
        ).length;
        const full_expiring = fullSells.filter(s => isExpiring(s.exp_date)).length;
        const full_expired = fullSells.filter(s => isExpired(s.exp_date)).length;

        // VIP
        const vip_sold = vipSells.length;
        const vip_presell = stocks.filter(
            s => s.status === "Pre-Sell" && s.pm === "Extra"
        ).length;
        const vip_expiring = vipSells.filter(s => isExpiring(s.exp_date)).length;
        const vip_expired = vipSells.filter(s => isExpired(s.exp_date)).length;

        // Shared
        const shared_sold = shared.length;
        const profiles_slot = shared_sold * maxProfiles;
        const profiles_sold = countStatus(profs, "Sold");
        const profiles_presell = countStatus(profs, "Pre-Sell");
        const profiles_left = Math.max(
            0,
            profiles_slot - profiles_sold - profiles_presell
        );
        const profile_expiring = profs.filter(p =>
            isExpiring(p.expire_date)
        ).length;
        const profile_expired = profs.filter(p =>
            isExpired(p.expire_date)
        ).length;

        return {
            stockz,
            stock_left,
            stock_sold,
            stock_hold,
            stock_cancel,

            ...(parsed?.full && {
                full_sold,
                full_presell,
                full_expiring,
                full_expired,
            }),

            ...(parsed?.vip && {
                vip_sold,
                vip_presell,
                vip_expiring,
                vip_expired,
            }),

            ...(parsed?.shared && {
                shared_sold,
                profiles_slot,
                profiles_left,
                profiles_sold,
                profiles_presell,
                profile_expiring,
                profile_expired,
            }),

            expiring:
                (parsed?.full ? full_expiring : 0) +
                (parsed?.vip ? vip_expiring : 0) +
                (parsed?.shared ? profile_expiring : 0),

            expired:
                (parsed?.full ? full_expired : 0) +
                (parsed?.vip ? vip_expired : 0) +
                (parsed?.shared ? profile_expired : 0),
        };
    });

    const TITLE_MAP: Record<string, string> = {
        stockz: "Total Stock",
        stock_left: "Stock Left",
        stock_sold: "Stock Sold",

        full_sold: "Sold Full",
        full_presell: "Pre-Sell Full",

        vip_sold: "Sold VIP",
        vip_presell: "Pre-Sell VIP",

        profiles_slot: "Total Shared Slots",
        profiles_left: "Shared Slots Left",
        profiles_sold: "Shared Slots Sold",
        profiles_presell: "Pre-Sell Shared Slots",
        shared_sold: "Shared Sold",

        expiring: "Expiring Soon",
        full_expiring: "Expiring Full",
        vip_expiring: "Expiring Premium",
        profile_expiring: "Expiring Shared",

        expired: "Expired",
        full_expired: "Expired Full",
        vip_expired: "Expired Premium",
        profile_expired: "Expired Shared",

        stock_hold: "On Hold",
        stock_cancel: "Cancelled",
    };


    const ICON_MAP: Record<string, JSX.Element> = {
        // Stock
        stockz: <Grid2x2 class="h-5 w-5" />,
        stock_left: <Package class="h-5 w-5" />,
        stock_sold: <PackageCheck class="h-5 w-5" />,

        // Full
        full_sold: <TvMinimal class="h-5 w-5" />,
        full_presell: <Clock3 class="h-5 w-5" />,

        // Premium
        vip_sold: <Crown class="h-5 w-5" />,
        vip_presell: <Clock3 class="h-5 w-5" />,

        // Shared
        profiles_slot: <Users class="h-5 w-5" />,
        profiles_left: <Users class="h-5 w-5" />,
        profiles_sold: <UserCheck class="h-5 w-5" />,
        profiles_presell: <Clock3 class="h-5 w-5" />,
        shared_sold: <UserCheck class="h-5 w-5" />,

        // Expiring
        expiring: <CalendarClock class="h-5 w-5" />,
        full_expiring: <CalendarClock class="h-5 w-5" />,
        vip_expiring: <CalendarClock class="h-5 w-5" />,
        profile_expiring: <CalendarClock class="h-5 w-5" />,

        // Expired
        expired: <CalendarX2 class="h-5 w-5" />,
        full_expired: <CalendarX2 class="h-5 w-5" />,
        vip_expired: <CalendarX2 class="h-5 w-5" />,
        profile_expired: <CalendarX2 class="h-5 w-5" />,

        // Others
        stock_hold: <PauseCircle class="h-5 w-5" />,
        stock_cancel: <Ban class="h-5 w-5" />,
    };


    const COLOR_MAP: Record<string, string> = {
        // Stock
        stockz: "bg-gradient-to-br from-primary/20 to-secondary/20 text-primary",
        stock_left: "bg-gradient-to-br from-success/20 to-emerald-500/20 text-success",
        stock_sold: "bg-gradient-to-br from-info/20 to-lime-500/20 text-info",

        // Full
        full_sold: "bg-gradient-to-br from-lime-500/20 to-indigo-500/20 text-lime-500",
        full_presell: "bg-gradient-to-br from-lime-500/20 to-lime-500/20 text-lime-500",

        // Premium
        vip_sold: "bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 text-violet-500",
        vip_presell: "bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-500",

        // Shared
        profiles_slot: "bg-gradient-to-br from-lime-500/20 to-teal-500/20 text-lime-500",
        profiles_left: "bg-gradient-to-br from-lime-500/20 to-teal-500/20 text-lime-500",
        profiles_sold: "bg-gradient-to-br from-lime-500/20 to-lime-500/20 text-lime-500",
        profiles_presell: "bg-gradient-to-br from-lime-500/20 to-indigo-500/20 text-lime-500",

        // Expiring
        expiring: "bg-gradient-to-br from-warning/20 to-amber-500/20 text-warning",
        full_expiring: "bg-gradient-to-br from-yellow-500/20 to-orange-500/20 text-yellow-600",
        vip_expiring: "bg-gradient-to-br from-amber-500/20 to-red-400/20 text-amber-600",
        profile_expiring: "bg-gradient-to-br from-orange-500/20 to-yellow-500/20 text-orange-600",

        // Expired
        expired: "bg-gradient-to-br from-error/20 to-rose-500/20 text-error",
        full_expired: "bg-gradient-to-br from-red-500/20 to-rose-600/20 text-red-500",
        vip_expired: "bg-gradient-to-br from-rose-500/20 to-pink-600/20 text-rose-500",
        profile_expired: "bg-gradient-to-br from-red-400/20 to-orange-500/20 text-red-500",

        // Others
        stock_hold: "bg-gradient-to-br from-orange-500/20 to-amber-500/20 text-orange-500",
        stock_cancel: "bg-gradient-to-br from-red-400/20 to-orange-500/20 text-red-500",
    };


    return (
        <div class="w-full px-4 md:px-8 py-4">
            <div class="flex items-center justify-between gap-4 mb-4">
                <div>
                    <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                        Overview
                    </h1>
                    <p class="text-xs sm:text-sm text-base-content/60">
                        All the stats and information about your product.
                    </p>
                </div>
            </div>
            <div>
                <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <For each={Object.entries(dashboardStats())}>
                        {([key, value]) => (
                            <OverViewcard
                                title={TITLE_MAP[key] || key}
                                value={String(value)}
                                icon={ICON_MAP[key] || <i class="fa-solid fa-chart-simple text-base-content/80"></i>}
                                color={COLOR_MAP[key] || "bg-gradient-to-br from-primary/20 to-secondary/20 text-primary"}
                            />
                        )}
                    </For>

                </div>
            </div>

        </div>
    );
};

export default Overview;
