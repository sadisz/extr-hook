import axios from "axios";
import { createEffect, createMemo, createSignal, Show } from "solid-js";
import OrderCard, { toBDTime } from "./components/order_card";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import MonthPicker from "../../components/MonthPicker";
import { PackageSearch, Search } from "lucide-solid";
import { useHook } from "../../context/HookProvider";
import { Portal } from "solid-js/web";
import OrderDetails from "./modals/order_details";
import DeleteModal from "../../components/DeleteModal";
import { DotLottieSolid } from "@lottiefiles/dotlottie-solid";
import loadingAnim from '../../assets/loading.json';

const RenewOrders = () => {

    const [prState, setPrState] = createSignal("IDLE");
    const [ordersData, setOrdersData] = createSignal([] as any[]);

    const [yearMonth, setYearMonth] = createSignal(new Date().toISOString().slice(0, 7));
    const [search, setSearch] = createSignal("");

    const { productsData, customerData } = useHook();

    const retrievePData = async (date: string) => {

        setPrState("FETCHING");

        await axios.post('/api/orders.php?k=reordersdata',
            {
                date: date
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    setOrdersData(response.data.neworders);
                    setPrState("FETCHED");
                } else {
                    setPrState("ERROR");
                }
            })
            .catch(error => {
                console.error('Error retrieving categories:', error);
                setPrState("ERROR");
            });

    }

    createEffect(() => {
        retrievePData(yearMonth());
    });

    const parsedProducts = createMemo(() => {
        return (productsData() || []).map((p) => {
            try {
                const { name } = JSON.parse(p.data);

                return {
                    sid: p.sid,
                    name: name ?? "Unknown Product",
                };
            } catch {
                return {
                    sid: p.sid,
                    name: "Unknown Product",
                };
            }
        });
    });

    const ordersWithData = createMemo(() => {
        const productMap = new Map(
            parsedProducts().map((p) => [p.sid, p.name])
        );

        const customerMap = new Map(
            (customerData() || []).map((c) => [Number(c.uid), c.name])
        );

        return (ordersData() || []).map((order) => ({
            ...order,
            product_name: productMap.get(order.accid) ?? "Unknown Product",
            cs_name: customerMap.get(Number(order.cs_token)) ?? "None",
        }));
    });



    const filteredOrders = createMemo(() => {
        const q = search().trim().toLowerCase();

        if (!q) return ordersWithData();

        return ordersWithData().filter((order) => {

            const searchable = [
                order.product_name,
                order.trx_id,
                order.cs_msisdn,
                order.total_items,
                order.total_amount,
                order.paid_amount,
                order.date,          // Original: 2026-07-21 03:20:00
                toBDTime(order.date),       // Display: 07/21/2026, 3:20 AM
                new Date(order.date).toLocaleDateString(), // 07/21/2026
                order.cs_name,
            ]
                .map(v => String(v ?? "").toLowerCase())
                .join(" ");

            return searchable.includes(q);
        });
    });


    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);

    const [orderID, setOrderID] = createSignal("");
    const [showOrderDetailsModal, setShowOrderDetailsModal] = createSignal(false);

    const [showDeleteModal, setShowDeleteModal] = createSignal(false);
    const [deleteOrderID, setDeleteOrderID] = createSignal("");


    return (
        <>

            <Show when={prState() === "FETCHING"} >
                <div class="h-[45dvh] w-full flex items-end justify-center">
                    <div class="w-22 h-22"> {/* Renders as 288px by 288px */}
                        <DotLottieSolid
                            data={JSON.stringify(loadingAnim)}
                            loop
                            autoplay
                        />
                    </div>
                </div>
            </Show>


            <Show when={prState() === "FETCHED"}>

                <Portal mount={document.getElementById("m-root")!}>
                    <OrderDetails
                        id={orderID()}
                        show={showOrderDetailsModal}
                        setShow={setShowOrderDetailsModal}
                    />

                    <DeleteModal
                        showDeleteModal={() => showDeleteModal()}
                        setShowDeleteModal={setShowDeleteModal}
                        idToDelete={deleteOrderID()}
                        href='/api/orders.php?k=delete'
                        delete_msg="Deleting Order..."
                        onSuccess={() => {
                            setOrdersData((prev) => prev.filter((order) => order.id !== deleteOrderID()));
                            setDeleteOrderID("");
                            setShowDeleteModal(false);

                        }}
                    />
                </Portal>

                <div class="w-full px-4 md:px-8 py-4">
                    <div class="flex items-center justify-between gap-4 mb-4">
                        <div>
                            <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                                Renew Orders
                            </h1>
                            <p class="text-xs sm:text-sm text-base-content/60">
                                Manage your products and their details here.
                            </p>
                        </div>
                        <div class="md:hidden">
                            <MonthPicker
                                class="w-auto shrink-0"
                                value={yearMonth()}
                                onChange={(ym) => {
                                    setYearMonth(ym);
                                }}
                            />
                        </div>
                    </div>
                    <div class="flex items-center justify-between rounded-full h-10 w-full order-2 lg:order-1 gap-2 mb-4">
                        <div class="flex flex-row lg:gap-1 gap-2 w-full lg:w-auto">
                            <span class="input border border-base-content/8 w-full lg:w-sm outline-none rounded-full shadow-none">
                                <Search class="h-5 w-5" />
                                <input type="text"
                                    placeholder="Search" class="grow"
                                    value={search()}
                                    onInput={(e) => setSearch(e.currentTarget.value)}
                                />
                                <kbd class="kbd rounded-full kbd-sm">⌘ K</kbd>
                            </span>
                        </div>
                        <div class="hidden md:flex">
                            <MonthPicker
                                class="w-auto shrink-0"
                                value={yearMonth()}
                                onChange={(ym) => {
                                    setYearMonth(ym);
                                    retrievePData(ym);
                                }}
                            />
                        </div>
                    </div>

                    <WindowVirtualizer arr={filteredOrders()} columnCount={layout()} cardHeight={368} gap={12} PT={0}>
                        {(data) => (


                            <OrderCard
                                order_status={data.status}
                                product_name={data.product_name}
                                paymentStatus={data.pm_status}
                                trxID={data.trx_id}
                                msisdn={data.cs_msisdn}
                                totalItems={data.total_items}
                                totalAmount={data.total_amount}
                                paidAmount={data.paid_amount}
                                orderDate={data.date}
                                cs_name={data.cs_name}
                                orderDetails={() => {
                                    setOrderID(data.id);
                                    setShowOrderDetailsModal(true);
                                }}

                                deleteOrder={() => {
                                    setDeleteOrderID(data.id);
                                    setShowDeleteModal(true);
                                }}
                            />
                        )}

                    </WindowVirtualizer>
                    <Show when={filteredOrders().length <= 0}>
                        <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                            <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                                <PackageSearch class="w-8 h-8 text-base-content/50" />
                            </div>

                            <h3 class="text-lg font-semibold text-base-content">
                                No Renewal Orders Found
                            </h3>

                            <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                                There are currently no new orders to display.
                                New renewal orders will appear here automatically.
                            </p>
                        </div>
                    </Show>
                </div>
            </Show>

        </>
    );
}

export default RenewOrders;