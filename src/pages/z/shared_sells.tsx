import { ChevronDown, CircleAlert, Search } from "lucide-solid";
import { createMemo, createSignal, For, onMount, Show } from "solid-js";
import { useZContext } from "./ZContext";
import { useHook } from "../../context/HookProvider";
import XWindowVirtualizer from "../../components/XWindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import { SharedSellsCard } from "./components/shdsellscard";
import { Portal } from "solid-js/web";
import ProfileManager from "./modals/profilemanager/profile_manager";
import DeleteModal from "../../components/DeleteModal";

interface NFProfile_X {
    uid: number;
    stock_id: number;
    sells_id: number;
    cs_token: string;
    pname: string;
    pin: string;
    tv: number;
    status: string;
    platform: string;
    price: number;
    expire_date?: string;
}

type SharedSellsCardProps = {
    profile_count: number;
    price: string;
    price_tv: string;
}


const SharedSells = (props: SharedSellsCardProps) => {

    onMount(() => {
        window.scrollTo(0, 0);
    });

    const [search, setSearch] = createSignal("");
    const [filterType, setFilterType] = createSignal("All Types");
    const [filterPM, setFilterPM] = createSignal("All Profiles");

    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);

    const { customerData } = useHook();

    const { stockData, sharedSells, profiles, setProfiles, setSharedSells, setStockData } = useZContext();

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    const data = createMemo(() => {
        const rawd = sharedSells() || [];

        const customerMap = customerData();

        const stockMap = Object.fromEntries(
            (stockData() || []).map((s: any) => [s.uid, s])
        );

        const profilesMap = (profiles() || []).reduce<Record<number, NFProfile_X[]>>((acc, p: any) => {
            const id = Number(p.sells_id);
            (acc[id] ??= []).push(p);
            return acc;
        }, {});

        const rawx = rawd.map((f: any) => {
            const s = stockMap[f.stock_id];

            const sellProfiles = profilesMap[f.uid] ?? [];

            let expiring_count = 0;
            let expired_count = 0;
            let pre_slcount = 0;

            const xprofiles = sellProfiles.map((p: any) => {
                const customer = customerMap.find(c => c.uid === Number(p.cs_token));
                const cs_name = customer ? customer.name : "None";

                let target = 0;

                if (p.expire_date) {
                    // Parse as UTC
                    target = new Date(
                        p.expire_date.replace(" ", "T") + "Z"
                    ).getTime();
                }

                // Milliseconds remaining until expiry
                const diff = target - Date.now();

                if (p.status === "Pre-Sell") {
                    pre_slcount++;
                } else {
                    if (diff <= 0) {
                        expired_count++;
                    } else if (diff <= 3 * 24 * 60 * 60 * 1000) {
                        expiring_count++;
                    }
                }

                return {
                    ...p,
                    cs_name,
                };
            });

            const search_k = xprofiles
                .map(p => `${p.cs_name} ${p.expire_date ?? ""} ${p.pname ?? ""}`.trim())
                .join(" ")
                .toLowerCase();

            return {
                ...f,
                email: s?.email ?? "",
                pass: s?.pass ?? "",
                name: s?.nm_on_acc ?? "",
                phone: s?.phn_nb ?? "",
                profiles: xprofiles,
                slot_used: xprofiles.length,
                search_k,
                expiring: expiring_count,
                expired: expired_count,
                pre_slcount,
            };
        });

        const keywords = search()
            .toLowerCase()
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        const rd = rawx.filter(raw => {
            const status_state =
                filterType() === "All Types"
                    ? true
                    : filterType() === "Expire Soon"
                        ? raw.expiring > 0
                        : raw.expired > 0;

            const status_slot =
                filterPM() === "All Profiles"
                    ? true
                    : filterPM() === "Free Slot"
                        ? raw.slot_used < props.profile_count
                        : raw.pre_slcount > 0;

            if (!status_state || !status_slot) return false;

            if (keywords.length === 0) return true;

            const searchable = `
            ${raw.email}
            ${raw.pass}
            ${raw.name}
            ${raw.phone}
            ${raw.search_k}
        `.toLowerCase();

            return keywords.every(k => searchable.includes(k));
        });

        rd.sort((a, b) => {
            if (filterType() === "Expire Soon") {
                return b.expiring - a.expiring;
            }

            if (filterPM() === "Free Slot") {
                return a.slot_used - b.slot_used;
            }

            if (a.expired !== b.expired) {
                return b.expired - a.expired;
            }

            if (a.expiring !== b.expiring) {
                return b.expiring - a.expiring;
            }

            return a.slot_used - b.slot_used;
        });

        return rd;
    });

    const filterTypes = ["All Types", "Expire Soon", "Expired"];
    const filterPlatform = ["All Profiles", "Free Slot", "Pre-Sell"];


    const [manageProfileModal, setManageProfileModal] = createSignal(false);
    const [sellsID, setSellsID] = createSignal("");
    const [accid, setAccid] = createSignal("");
    const [stockid, setStockid] = createSignal("");

    const [showDeleteModal, setShowDeleteModal] = createSignal(false);
    const [deleteUID, setDeleteUID] = createSignal<number | null>(null);
    const [deleteStockID, setDeleteStockID] = createSignal<number | null>(null);

    return (
        <>
            <Portal mount={document.getElementById("m-root")!}>
                <ProfileManager
                    price={props.price}
                    price_tv={props.price_tv}
                    showProfileManager={() => manageProfileModal()}
                    setShowProfileManager={setManageProfileModal}
                    maxProfiles={props.profile_count}
                    sells_id={Number(sellsID())}
                    accid={accid()}
                    stock_id={stockid()}
                />
                <DeleteModal
                    showDeleteModal={() => showDeleteModal()}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={deleteUID() !== null ? String(deleteUID()) : ""}
                    href='/api/prod.php?k=delsharedsell'
                    delete_msg="Deleting Sell..."
                    onSuccess={() => {
                        setStockData((prev) =>
                            prev.map((item) =>
                                item.uid === deleteStockID()
                                    ? { ...item, status: "Available" }
                                    : item
                            )
                        );
                        setProfiles((prev) => prev.filter((p) => p.sells_id !== deleteUID()));

                        setSharedSells((prev) => prev.filter((s) => s.uid !== deleteUID()));
                        setDeleteUID(null);
                        setDeleteStockID(null);
                        setShowDeleteModal(false);
                    }}
                />
            </Portal>
            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            Shared Sells
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your shared sells.
                        </p>
                    </div>

                </div>

                <div class="flex items-center justify-between rounded-full w-full order-2 lg:order-1 gap-3 mb-3 flex-col md:flex-row">
                    <div class="flex flex-row lg:gap-1 gap-2 w-full lg:w-auto">
                        <span class="input border border-base-content/8 w-full lg:w-sm outline-none rounded-full shadow-none">
                            <Search class="h-5 w-5" />
                            <input type="text"
                                value={search()}
                                onInput={(e) => setSearch(e.currentTarget.value)}
                                placeholder="Search" class="grow" />
                            <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                        </span>
                    </div>

                    <div class="grid grid-cols-2 gap-2 w-full md:w-auto">

                        <div class="dropdown dropdown-end w-full">
                            <button
                                tabindex={0}
                                class="group flex h-10 w-full bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95 active:shadow-none"
                            >

                                <span>{filterType()}</span>

                                <ChevronDown
                                    size={14}
                                    class="shrink-0 opacity-70 transition-transform duration-200"
                                />
                            </button>

                            <div tabindex={0} class="dropdown-content z-50 mt-2 w-48 rounded-xl border border-base-300 bg-theme-cs shadow-sm">
                                <div class="flex flex-col gap-3">
                                    <div class="max-h-64 space-y-1 overflow-y-auto px-2 mx-1 my-2">
                                        <For each={filterTypes}>
                                            {(type) => (
                                                <button
                                                    type="button"
                                                    class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                                    classList={{
                                                        "bg-base-200 border border-base-content/8":
                                                            filterType() === type,
                                                        "hover:bg-base-content/5 border border-transparent":
                                                            filterType() !== type,
                                                    }}
                                                    onClick={() => {
                                                        setFilterType(type);
                                                        closeDropdown();
                                                    }}
                                                >
                                                    <span class="relative z-10">{type}</span>
                                                </button>
                                            )}
                                        </For>

                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="dropdown dropdown-end w-full">
                            <button
                                tabindex={0}
                                class="group flex h-10 w-full bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:brightness-95 active:shadow-none"
                            >

                                <span>{filterPM()}</span>

                                <ChevronDown
                                    size={14}
                                    class="shrink-0 opacity-70 transition-transform duration-200"
                                />
                            </button>

                            <div tabindex={0} class="dropdown-content z-50 mt-2 w-48 rounded-xl border border-base-300 bg-theme-cs shadow-sm">
                                <div class="flex flex-col gap-3">
                                    <div class="max-h-64 space-y-1 overflow-y-auto px-2 mx-1 my-2">
                                        <For each={filterPlatform}>
                                            {(platform) => (
                                                <button
                                                    type="button"
                                                    class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                                    classList={{
                                                        "bg-base-200 border border-base-content/8":
                                                            filterPM() === platform,
                                                        "hover:bg-base-content/5 border border-transparent":
                                                            filterPM() !== platform,
                                                    }}
                                                    onClick={() => {
                                                        setFilterPM(platform);
                                                        closeDropdown();
                                                    }}
                                                >
                                                    <span class="relative z-10">{platform}</span>
                                                </button>
                                            )}
                                        </For>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <div class="w-full">
                    <XWindowVirtualizer arr={data()} columnCount={layout()} estimatedHeight={352} gap={12} PT={0}>
                        {(data) => (
                            <SharedSellsCard
                                uid={data.uid}
                                stock_id={data.stock_id}
                                email={data.email}
                                pass={data.pass}
                                name={data.name}
                                phone={data.phone}
                                profiles={data.profiles}
                                profile_count={props.profile_count}
                                onManageProfile={() => {
                                    setSellsID(data.uid);
                                    setAccid(data.accid);
                                    setStockid(data.stock_id);
                                    setManageProfileModal(data.uid)
                                }}

                                onDeleteSharedSell={() => {
                                    setDeleteUID(data.uid);
                                    setDeleteStockID(data.stock_id);
                                    setShowDeleteModal(true);
                                }}
                            />
                        )}
                    </XWindowVirtualizer>
                </div>


                <Show when={data().length === 0}>
                    <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                        <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                            <CircleAlert class="w-8 h-8 text-base-content/50" />
                        </div>

                        <h3 class="text-lg font-semibold text-base-content">
                            No Shared Sells Found
                        </h3>

                        <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                            There are currently no Shared sells to display.
                        </p>
                    </div>
                </Show>
            </div>
        </>
    );
};

export default SharedSells;