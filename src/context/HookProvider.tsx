import axios from 'axios';
import { ArrowUpDown, Grid2x2Plus, LayoutDashboard } from 'lucide-solid';
import { createContext, useContext, createSignal, type ParentComponent, type JSX, onMount, type Setter, type Accessor, createEffect, on, Show } from 'solid-js';
import type { FinSum } from './HookContext';
import { DotLottieSolid } from '@lottiefiles/dotlottie-solid';
import loadingAnim from '../assets/loading.json';
import { Portal } from 'solid-js/web';
import SidebarMobile from '../ux/sidebar_mobile';
import Sidebar_Desktop2 from '../ux/sidebar_desktop';
import Topbar_Mobile from '../ux/topbar_mobile';
import Topbar_Desktop from '../ux/topbar_desktop';


type HookContextType = {
    sidebarOpen: Accessor<boolean>;
    setSidebarOpen: Setter<boolean>;
    menu_expense: Accessor<{ id: number; menu: string; icon: () => JSX.Element }[]>;

    hookState: Accessor<string>;
    setHookState: Setter<string>;
    yearMonth: Accessor<string>;
    setYearMonth: Setter<string>;
    fetch: Accessor<boolean>;
    setFetch: Setter<boolean>;
    expenseState: Accessor<string>;
    setExpenseState: Setter<string>;
    cusPanelUrl: Accessor<string>;
    setCusPanelUrl: Setter<string>;

    expenseCategories: Accessor<any[]>;
    setExpenseCategories: Setter<any[]>;

    transactionData: Accessor<any[]>;
    setTransactionData: Setter<any[]>;

    prvMonthData: Accessor<any[]>;
    setPrvMonthData: Setter<any[]>;

    sixmData: Accessor<FinSum>;
    setSixmData: Setter<FinSum>;

    customerData: Accessor<any[]>;
    setCustomerData: Setter<any[]>;

    productsData: Accessor<any[]>;
    setProductsData: Setter<any[]>;

    dockPadding: Accessor<boolean>;
    setDockPadding: Setter<boolean>;

    bkashCredentials: Accessor<any[]>;
    setBkashCredentials: Setter<any[]>;


};

const HookContext = createContext<HookContextType>();

export const HookProvider: ParentComponent = (props) => {

    const [sidebarOpen, setSidebarOpen] = createSignal(false);
    const [cusPanelUrl, setCusPanelUrl] = createSignal("");

    const [expenseCategories, setExpenseCategories] = createSignal([] as any[]);
    const [transactionData, setTransactionData] = createSignal([] as any[]);
    const [prvMonthData, setPrvMonthData] = createSignal([] as any[]);
    const [customerData, setCustomerData] = createSignal([] as any[]);
    const [productsData, setProductsData] = createSignal([] as any[]);
    const [bkashCredentials, setBkashCredentials] = createSignal([] as any[]);

    const [dockPadding, setDockPadding] = createSignal(false);

    const [sixmData, setSixmData] = createSignal<FinSum>({
        MK: [],
        M: [],
        I: [0, 0, 0, 0, 0, 0],
        E: [0, 0, 0, 0, 0, 0],
    });

    const [yearMonth, setYearMonth] = createSignal("2026-05");
    const [fetch, setFetch] = createSignal(false);


    const [hookState, setHookState] = createSignal("IDLE");
    const [expenseState, setExpenseState] = createSignal("IDLE");

    const host = window.location.hostname;
    const parts = host.split(".");
    const csurl = "https://" + (parts.length > 2 ? parts.slice(-2).join(".") : host);

    const retrieveHookData = async () => {

        setHookState("FETCHING");

        await axios.post('/api/hook.php?k=data',
            {},
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {

                    setYearMonth(response.data.year_month);
                    setFetch(false);

                    setExpenseCategories(response.data.categories);
                    setTransactionData(response.data.em_transactions);
                    setPrvMonthData(response.data.prev_month_data);
                    setCustomerData(response.data.customers);
                    setProductsData(response.data.products);
                    setBkashCredentials(response.data.bk_cred);
                    setCusPanelUrl(response.data.panel[0]?.link || csurl);

                    setSixmData(
                        response.data.sixm_data ?? {
                            MK: [],
                            M: [],
                            I: [0, 0, 0, 0, 0, 0],
                            E: [0, 0, 0, 0, 0, 0],
                        }
                    );

                    setHookState("FETCHED");
                    setExpenseState("FETCHED");

                } else {
                    setHookState("ERROR");
                }
            })
            .catch(error => {
                console.error('Error retrieving categories:', error);
                setHookState("ERROR");
            });

    }

    let controller: AbortController | null = null;

    createEffect(
        on(() => yearMonth(), () => {

            if (!fetch()) return;

            controller?.abort();

            controller = new AbortController();

            setExpenseState("FETCHING");
            axios.post('/api/expense.php?k=data',
                { year_month: yearMonth() },
                {
                    withCredentials: true,
                    signal: controller.signal
                }
            )
                .then(response => {
                    if (response.data.status) {

                        setTransactionData(response.data.em_transactions);
                        setPrvMonthData(response.data.prev_month_data);
                        setSixmData(
                            response.data.sixm_data ?? {
                                MK: [],
                                M: [],
                                I: [0, 0, 0, 0, 0, 0],
                                E: [0, 0, 0, 0, 0, 0],
                            }
                        );
                        setFetch(false);
                        setExpenseState("FETCHED");
                    } else {
                        setExpenseState("ERROR");
                        setFetch(false);
                    }
                })
                .catch(error => {
                    if (error.code === "ERR_CANCELED") {
                        return;
                    }
                    console.error('Error retrieving transactions:', error);
                    setExpenseState("ERROR");
                    setFetch(false);
                });

        }, { defer: true })
    );

    onMount(() => {
        retrieveHookData();
    });




    const overview = () => <LayoutDashboard class="w-4 h-4" />;
    const transactions = () => <ArrowUpDown class="w-4 h-4" />;
    const categories = () => <Grid2x2Plus class="w-4 h-4" />;

    const [menu_expense] = createSignal([
        { id: 1, menu: "overview", icon: overview },
        { id: 2, menu: "transactions", icon: transactions },
        { id: 3, menu: "categories", icon: categories }
    ]);

    return (
        <HookContext.Provider value={{
            sidebarOpen,
            setSidebarOpen,
            menu_expense,
            hookState,
            setHookState,
            expenseState,
            setExpenseState,
            yearMonth,
            setYearMonth,
            fetch,
            setFetch,
            cusPanelUrl,
            setCusPanelUrl,
            expenseCategories,
            setExpenseCategories,

            transactionData,
            setTransactionData,

            prvMonthData,
            setPrvMonthData,

            sixmData,
            setSixmData,
            customerData,
            setCustomerData,
            productsData,
            setProductsData,
            dockPadding,
            setDockPadding,
            bkashCredentials,
            setBkashCredentials
        }}>

            <Portal mount={document.getElementById("m-root")!}>
                <Topbar_Desktop />
                <Topbar_Mobile />
                <Sidebar_Desktop2 />
                <SidebarMobile />
            </Portal>
            <Portal mount={document.getElementById("main-content")!}>
                <Show when={hookState() === "FETCHING"} fallback={props.children}>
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
            </Portal>
        </HookContext.Provider>
    );
};

export function useHook() {
    const context = useContext(HookContext);
    if (!context) {
        throw new Error("useHook must be used within a HookProvider");
    }
    return context;
}