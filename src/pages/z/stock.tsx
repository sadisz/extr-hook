import { ChevronDown, Plus, Search } from "lucide-solid";
import { createMemo, createSignal, For, onCleanup, Show } from "solid-js";
import AddStock from "./modals/createstock";
import { Portal } from "solid-js/web";
import { useZContext } from "./ZContext";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import StockCard from "./components/stockcard";
import DeleteModal from "../../components/DeleteModal";
import EditStock from "./modals/editstock";
import CreateSell from "./modals/create_sell";
import ProfileManager from "./modals/profilemanager/profile_manager";


type StockProps = {
    price: string;
    profile_count: number;
};

const Stock = (props: StockProps) => {

    onCleanup(() => {
        window.scrollTo(0, 0);
    });

    const [search, setSearch] = createSignal("");
    const [filterType, setFilterType] = createSignal("All Types");
    const [filterPM, setFilterPM] = createSignal("All PM");
    const [showAddStock, setShowAddStock] = createSignal(false);
    const [showEditStock, setShowEditStock] = createSignal({ uid: "", show: false });
    const [showDeleteModal, setShowDeleteModal] = createSignal({ uid: "", show: false });


    const [showCreateSell, setShowCreateSell] = createSignal({
        show: false,
        uid: "",
        acc_nm: "",
        price: "",
        acc_email: "",
        accid: "",
        maxProfile: 5,
        full: true,
        shared: false,
        pro: false
    });

    const { prod_data, stockData, setStockData, setSells, setProSells, setSharedSells, setProfiles } = useZContext();
    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);

    const closeDropdown = () => {
        const elem = document.activeElement;
        if (elem instanceof HTMLElement) {
            elem.blur();
        }
    };


    const xstock = createMemo(() => {
        const keyword = search().trim().toLowerCase();

        return stockData()
            .filter((item) => {
                const matchesSearch =
                    keyword === "" ||
                    item.email?.toLowerCase().includes(keyword) ||
                    item.pass?.toLowerCase().includes(keyword) ||
                    item.nm_on_acc?.toLowerCase().includes(keyword) ||
                    item.acc_country?.toLowerCase().includes(keyword) ||
                    item.phn_nb?.toLowerCase().includes(keyword) ||
                    item.payment_details?.toLowerCase().includes(keyword) ||
                    item.req_by?.toLowerCase().includes(keyword) ||
                    item.acc_cr_date?.toLowerCase().includes(keyword) ||
                    item.next_pay_date?.toLowerCase().includes(keyword);

                const matchesType =
                    filterType() === "All Types" ||
                    item.status === filterType();

                const matchesPM =
                    filterPM() === "All PM" ||
                    item.pm === filterPM();

                return matchesSearch && matchesType && matchesPM;
            })
            .sort((a, b) => {
                const aDate = a.next_pay_date
                    ? new Date(a.next_pay_date).getTime()
                    : null;

                const bDate = b.next_pay_date
                    ? new Date(b.next_pay_date).getTime()
                    : null;

                if (aDate === null && bDate === null) return 0;
                if (aDate === null) return 1;
                if (bDate === null) return -1;

                return aDate - bDate;
            });
    });

    const filterTypes = ["All Types", "Available", "Pre Sell", "Sold", "Hold", "Cancelled"];
    const filterPMs = ["All PM", "Card", "PayPal", "3rd Party", "Extra"];

    const [manageProfileModal, setManageProfileModal] = createSignal(false);
    const [sellsID, setSellsID] = createSignal("");
    const [stockid, setStockid] = createSignal("");

    return (

        <>

            <Portal mount={document.getElementById("m-root")!}>
                <>
                    <AddStock
                        accid={prod_data.product_sid}
                        showAddStock={showAddStock}
                        setShowAddStock={setShowAddStock}
                        onSuccess={(stock) => {
                            setStockData((prev) => [stock, ...prev]);

                        }}
                    />

                    <EditStock
                        accid={prod_data.product_sid}
                        data={stockData().find((s) => s.uid === showEditStock().uid)}
                        showEditStock={() => showEditStock().show}
                        setShowEditStock={setShowEditStock}
                        onSuccess={(edited, stat) => {
                            setStockData((prev) => prev.map((s) => (s.uid === edited.uid ? edited : s)));
                            setShowEditStock({ uid: "", show: false });
                            if (stat) {
                                setSells(prev =>
                                    prev.filter(unix => unix.stock_id !== edited.uid)
                                );
                                setProSells(prev =>
                                    prev.filter(unix => unix.stock_id !== edited.uid)
                                );
                                setSharedSells(prev =>
                                    prev.filter(unix => unix.stock_id !== edited.uid)
                                );
                                setProfiles(prev =>
                                    prev.filter(unix => unix.stock_id !== edited.uid)
                                );
                            }
                        }}
                    />

                    <DeleteModal
                        showDeleteModal={() => showDeleteModal().show}
                        setShowDeleteModal={setShowDeleteModal}
                        idToDelete={showDeleteModal().uid}
                        href='/api/prod.php?k=delete-stock'
                        delete_msg="Deleting Stock..."
                        onSuccess={() => {
                            setStockData((prev) => prev.filter((stock) => stock.uid !== showDeleteModal().uid));
                            setSells(prev =>
                                prev.filter(unix => unix.stock_id !== showDeleteModal().uid)
                            );
                            setProSells(prev =>
                                prev.filter(unix => unix.stock_id !== showDeleteModal().uid)
                            );
                            setSharedSells(prev =>
                                prev.filter(unix => unix.stock_id !== showDeleteModal().uid)
                            );

                            setProfiles(prev =>
                                prev.filter(unix => unix.stock_id !== showDeleteModal().uid)
                            );

                            setShowDeleteModal({ uid: "", show: false });
                        }}
                    />

                    <CreateSell
                        full={showCreateSell().full}
                        shared={showCreateSell().shared}
                        pro={showCreateSell().pro}
                        acc_nm={showCreateSell().acc_nm}
                        acc_email={showCreateSell().acc_email}
                        accid={prod_data.product_sid}
                        maxProfile={showCreateSell().maxProfile}
                        price={showCreateSell().price}
                        stock_id={showCreateSell().uid}
                        showCreateSell={() => showCreateSell().show}
                        setShowCreateSell={(showVal) =>
                            setShowCreateSell((prev) => ({ ...prev, show: showVal }))
                        }
                        onSuccess={(sell_dat, sell_type, stock_id) => {
                            setStockData((prev) =>
                                prev.map((stock) =>
                                    stock.uid === stock_id
                                        ? { ...stock, status: "Sold" }
                                        : stock
                                )
                            );
                            if (sell_type === "Full") {
                                setSells((prev) => [...prev, sell_dat]);
                            } else if (sell_type === "Shared") {
                                setSellsID(sell_dat.uid);
                                setStockid(stock_id);
                                setManageProfileModal(true);
                                setSharedSells((prev) => [...prev, sell_dat]);

                            } else if (sell_type === "Pro") {
                                setProSells((prev) => [...prev, sell_dat]);
                            }
                        }}
                    />

                    <ProfileManager
                        price={props.price}
                        price_tv={prod_data.price_tv}
                        showProfileManager={() => manageProfileModal()}
                        setShowProfileManager={setManageProfileModal}
                        maxProfiles={props.profile_count}
                        sells_id={Number(sellsID())}
                        accid={prod_data.product_sid}
                        stock_id={stockid()}
                    />

                </>
            </Portal>


            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            Stocks
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your product stocks.
                        </p>
                    </div>

                    <button class="flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200 active:shadow-none"
                        onClick={() => setShowAddStock(true)}
                    >
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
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
                                        <For each={filterPMs}>
                                            {(pm) => (
                                                <button
                                                    type="button"
                                                    class="relative font-medium w-full overflow-hidden cursor-pointer select-none rounded-xl px-4 py-2.5 text-left text-xs transition-colors duration-150 touch-manipulation before:absolute before:inset-0 before:rounded-full before:bg-white/0 before:transition-colors before:duration-150"
                                                    classList={{
                                                        "bg-base-200 border border-base-content/8":
                                                            filterPM() === pm,
                                                        "hover:bg-base-content/5 border border-transparent":
                                                            filterPM() !== pm,
                                                    }}
                                                    onClick={() => {
                                                        setFilterPM(pm);
                                                        closeDropdown();
                                                    }}
                                                >
                                                    <span class="relative z-10">{pm}</span>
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
                    <WindowVirtualizer arr={xstock()} columnCount={layout()} cardHeight={356} gap={12} PT={0}>
                        {(data) => (
                            <StockCard
                                uid={data.uid}
                                email={data.email}
                                pass={data.pass}
                                name={data.nm_on_acc}
                                country={data.acc_country}
                                phone={data.phn_nb}
                                createDate={data.acc_cr_date}
                                status={data.status}
                                paymentMethod={data.pm}
                                paymentDetails={data.payment_details}
                                nextPayDate={data.next_pay_date}
                                pwcr={data.pr_req}
                                req_by={data.pw_req_by}
                                onEdit={() => {
                                    setShowEditStock({ uid: data.uid, show: true });
                                }}
                                onDelete={() => {
                                    setShowDeleteModal({ uid: data.uid, show: true });
                                }}

                                onCreateSell={() => {
                                    const isExtraVip = data.pm === "Extra" && prod_data.vip;

                                    setShowCreateSell({
                                        show: true,
                                        uid: data.uid,
                                        acc_nm: data.nm_on_acc,
                                        acc_email: data.email,
                                        accid: prod_data.product_sid,
                                        maxProfile: prod_data.max_profiles,
                                        price: isExtraVip ? prod_data.price_vip : prod_data.price_full,
                                        full: isExtraVip ? false : prod_data.full,
                                        shared: isExtraVip ? false : prod_data.shared,
                                        pro: isExtraVip
                                    });
                                }}

                            />
                        )}
                    </WindowVirtualizer>
                </div>


                <Show when={xstock().length === 0}>
                    <div class="flex flex-col items-center justify-center py-20 px-4 text-center bg-theme-cs-content rounded-2xl border border-dashed border-base-content/5 mt-6">
                        <div class="bg-gray-50 p-4 rounded-full mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-gray-400" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"></path></svg>
                        </div>
                        <h2 class="text-lg font-semibold text-gray-700 mb-2">No Stocks found</h2>
                        <p class="text-sm text-gray-500">You haven't added any stocks yet. Click the "Add" button to create a new stock.</p>
                    </div>
                </Show>
            </div>
        </>
    );
};

export default Stock;