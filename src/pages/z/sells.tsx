import { ChevronDown, CircleAlert, Search } from "lucide-solid";
import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import { useZContext } from "./ZContext";
import { useHook } from "../../context/HookProvider";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import { SellsFullCard } from "./components/sellscard";
import DeleteModal from "../../components/DeleteModal";
import { Portal } from "solid-js/web";
import EditSell from "./modals/edit_sell";


type sellsProps = {
    type: string;
};

const Sells = (props: sellsProps) => {

    onCleanup(() => {
        window.scrollTo(0, 0);
    });

    const [search, setSearch] = createSignal("");

    const [filterType, setFilterType] = createSignal("All Types");
    const [filterPM, setFilterPM] = createSignal("All Platforms");

    const [showDeleteModal, setShowDeleteModal] = createSignal(false);
    const [deleteID, setDeleteID] = createSignal("");
    const [delStockIDStatusID, setDelStockIDStatusID] = createSignal("");

    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);

    const { sells, setSells, setProSells, proSells, stockData, setStockData } = useZContext();

    const { customerData } = useHook();

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };

    const data = createMemo(() => {
        const rawd = props.type === "Full" ? sells() : proSells();
        const now = Date.now();

        const stockMap = Object.fromEntries(
            stockData().map((s: any) => [s.uid, s])
        );

        const customerMap = Object.fromEntries(
            (customerData() || []).map(c => [c.uid, c])
        );

        const rawx = rawd.map((f: any) => {
            const s = stockMap[f.stock_id];

            const target = f.exp_date
                ? new Date(f.exp_date.replace(" ", "T") + "Z").getTime()
                : 0;

            const distance = target - now;
            const d = Math.floor(distance / (1000 * 60 * 60 * 24));

            const isExpired = d < 0 ? 2 : d < 3 ? 1 : 0;

            const customer = customerMap[f.cs_token];

            return {
                ...f,
                email: s?.email ?? "",
                pass: s?.pass ?? "",
                name: s?.nm_on_acc ?? "",
                phone: s?.phn_nb ?? "",
                isExpired,
                customer_name: customer?.name ?? "",
            };
        });

        const srclw = search().toLowerCase().trim();
        const srckw = srclw.split(' ').filter(Boolean);

        const raw = rawx.filter((raw) => {
            const st_val = filterType() === "Available" ? 0 : filterType() === "Expire Soon" ? 1 : 2;
            const status_state = filterType() === "All Types" || raw.isExpired === st_val;
            const status_platform = filterPM() === "All Platforms" || raw.platform.toLowerCase() === filterPM().toLowerCase();

            if (srckw.length === 0) {
                return status_state && status_platform;
            }

            const itemSearchableString = `
                ${raw.email.toLowerCase()} 
                ${raw.pass.toLowerCase()} 
                ${raw.name.toLowerCase()} 
                ${raw.phone.toLowerCase()} 
                ${raw.customer_name.toLowerCase()} 
                ${raw.exp_date.toLowerCase()} 
                ${raw.price} 
            `;

            const sm = srckw.every(keyword =>
                itemSearchableString.includes(keyword)
            );

            return status_state && status_platform && sm;

        });

        return raw;

    });


    const filterTypes = ["All Types", "Expire Soon", "Expired"];
    const filterPlatform = ["All Platforms", "WhatsApp", "Telegram", "Facebook", "Website", "Others"];

    const [showEditSell, setShowEditSell] = createSignal(false);
    const [editCsToken, setEditCsToken] = createSignal("");
    const [editPlatform, setEditPlatform] = createSignal("");
    const [editPrice, setEditPrice] = createSignal("");
    const [editRegDate, setEditRegDate] = createSignal("");
    const [editExpDate, setEditExpDate] = createSignal("");
    const [editId, setEditId] = createSignal("");


    return (
        <>
            <Portal mount={document.getElementById("m-root")!}>
                <>

                    <DeleteModal
                        showDeleteModal={() => showDeleteModal()}
                        setShowDeleteModal={setShowDeleteModal}
                        idToDelete={deleteID()}
                        href='/api/prod.php?k=delete-sell'
                        delete_msg="Deleting Sell..."
                        onSuccess={() => {
                            setStockData((prev) =>
                                prev.map((item) =>
                                    item.uid === delStockIDStatusID()
                                        ? { ...item, status: "Available" }
                                        : item
                                )
                            );

                            if (props.type === "Full") {
                                setSells((prev) => prev.filter((item) => item.uid !== deleteID()));
                            } else {
                                setProSells((prev) => prev.filter((item) => item.uid !== deleteID()));
                            }

                            setShowDeleteModal(false);
                            setDeleteID("");
                            setDelStockIDStatusID("");
                        }}
                    />

                    <EditSell
                        id={editId()}
                        cs_token={editCsToken()}
                        platform={editPlatform()}
                        price={editPrice()}
                        reg_date={editRegDate()}
                        exp_date={editExpDate()}
                        showEditSell={showEditSell}
                        setShowEditSell={setShowEditSell}
                        type={props.type}
                        onSuccess={(resp) => {
                            if (props.type === "Full") {
                                setSells((prev) => prev.map((item) =>
                                    item.uid === editId()
                                        ? { ...item, platform: resp.platform, price: resp.price, cs_token: resp.cs_token, reg_date: resp.reg_date, exp_date: resp.exp_date }
                                        : item
                                ));
                            } else {
                                setProSells((prev) => prev.map((item) =>
                                    item.uid === editId()
                                        ? { ...item, platform: resp.platform, price: resp.price, cs_token: resp.cs_token, reg_date: resp.reg_date, exp_date: resp.exp_date }
                                        : item
                                ));
                            }

                            setShowEditSell(false);
                        }}
                    />
                </>
            </Portal>

            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            {props.type === "Full" ? "Full Sells" : "Pro Sells"}
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your product sells.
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
                    <WindowVirtualizer arr={data()} columnCount={layout()} cardHeight={352} gap={12} PT={0}>
                        {(data) => (
                            <SellsFullCard
                                uid={data.uid}
                                email={data.email}
                                pass={data.pass}
                                name={data.name}
                                phone={data.phone}
                                platfrom={data.platform}
                                sold_pr={data.price}
                                exp_date={data.exp_date}
                                cs_token={data.cs_token}
                                vip={props.type === "Full" ? false : true}
                                onEdit={() => {
                                    setEditId(data.uid);
                                    setEditCsToken(data.cs_token);
                                    setEditPlatform(data.platform);
                                    setEditPrice(data.price);
                                    setEditRegDate(data.reg_date);
                                    setEditExpDate(data.exp_date);
                                    setShowEditSell(true);

                                }}
                                onDelete={(uid) => {
                                    setDeleteID(uid);
                                    setDelStockIDStatusID(data.stock_id);
                                    setShowDeleteModal(true);
                                }}
                            />
                        )}
                    </WindowVirtualizer>
                </div>


                <Show when={data().length === 0}>
                    <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                        <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                            <CircleAlert class="w-8 h-8 text-base-content/50" />
                        </div>

                        <h3 class="text-lg font-semibold text-base-content">
                            No {props.type === "Full" ? "Full Sells" : "Pro Sells"} Found
                        </h3>

                        <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                            There are currently no {props.type === "Full" ? "Full Sells" : "Pro Sells"} to display.
                        </p>
                    </div>
                </Show>
            </div>
        </>
    );
};

export default Sells;