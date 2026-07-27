import { ArrowUp, Grid2x2Plus, IterationCw, Plus, TrendingDown, TrendingUp } from "lucide-solid";
import MonthPicker from "../../components/MonthPicker";
import { useHook } from "../../context/HookProvider";
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import getChange from "./utils/xvalue";
import OvCard from "./components/OvCard";
import { EmDailyData } from "./utils/EmDailyData";
import TransactionCard from "./components/TransactionCard";
import { Portal } from "solid-js/web";
import DeleteModal from "../../components/DeleteModal";
import EditTransaction from "./modals/edit_transaction";
import AddTransaction from "./modals/create_transaction";

import * as echarts from "echarts/core";

import {
    LineChart,
    BarChart,
} from "echarts/charts";

import {
    GridComponent,
    TooltipComponent,
} from "echarts/components";

import { CanvasRenderer } from "echarts/renderers";
import Dock_Mobile from "../../ux/dock_mobile";
import { A } from "@solidjs/router";

echarts.use([
    LineChart,
    BarChart,
    GridComponent,
    TooltipComponent,
    CanvasRenderer,
]);

const ExpenseOverview = () => {
    const { yearMonth, setYearMonth, expenseState, setFetch } = useHook();
    const { prvMonthData, transactionData, setTransactionData, expenseCategories } = useHook();
    const { sixmData, setSixmData } = useHook();


    const [showAddTransactionModal, setShowAddTransactionModal] = createSignal(false);
    const [showEditTransactionModal, setShowEditTransactionModal] = createSignal({ uid: "", show: false });
    const [showDeleteModal, setShowDeleteModal] = createSignal({ uid: "", show: false });


    const xcategories = createMemo(() => {
        return expenseCategories() ?? [];
    });

    const xtransactions = createMemo(() =>
        transactionData().slice(0, 9)
    );

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    const currentYM = `${year}-${month}`;
    const crr_date_value = new Date().getDate();

    // Refs for Line Chart
    const [container, setContainer] = createSignal<HTMLDivElement>();
    const [wrapper, setWrapper] = createSignal<HTMLDivElement>();
    const [chartTarget, setChartTarget] = createSignal<HTMLDivElement>();
    const [siz, setSiz] = createSignal(0);

    // Ref for Bar Chart
    const [barChartTarget, setBarChartTarget] = createSignal<HTMLDivElement>();

    const [neuroData, setNeuroData] = createSignal<{
        D: string[];
        I: number[];
        E: number[];
    }>({
        D: [],
        I: [],
        E: [],
    });

    createEffect(() => {
        setNeuroData(
            EmDailyData(transactionData()) as {
                D: string[];
                I: number[];
                E: number[];
            }
        );
    });

    const overview = createMemo(() => {
        const data = (transactionData() ?? []).reduce(
            (acc, t) => {
                if (t.type === "income") acc.income += t.amount;
                else if (t.type === "expense") acc.expense += t.amount;
                return acc;
            },
            { income: 0, expense: 0 }
        );

        const transactions = transactionData()?.length ?? 0;

        const prevData = {
            income: prvMonthData()[0]?.total_income ?? 0,
            expense: prvMonthData()[0]?.total_expense ?? 0,
            transactions: prvMonthData()[0]?.total_transactions ?? 0,
        };

        const revenue = data.income - data.expense;
        const prevRevenue = prevData.income - prevData.expense;

        return {
            data: { ...data, revenue, transactions },
            prevData: { ...prevData, revenue: prevRevenue },
            incomeChange: getChange(data.income, prevData.income),
            expenseChange: getChange(data.expense, prevData.expense),
            revenueChange: getChange(revenue, prevRevenue),
            transactionsChange: getChange(transactions, prevData.transactions),
        };
    });


    createEffect(() => {
        setSixmData(prev => ({
            ...prev,
            I: (prev as any).I?.map((v: number, i: number) => (i === 5 ? overview().data.income : v)) ?? [],
            E: (prev as any).E?.map((v: number, i: number) => (i === 5 ? overview().data.expense : v)) ?? [],
        }));
    });



    // MOCK DATA for the 6 Months Overview Bar Chart 
    // TODO: Replace this with your actual data from hookData()
    const sixMOverview = createMemo(() => sixmData());

    // Handle Scroll Container Sizing and Horizontal Scroll Logic
    createEffect(() => {
        const wrapEl = wrapper();
        const contEl = container();
        const data = neuroData();
        const width = siz();
        const currentYearMonth = yearMonth();

        if (wrapEl) {
            const chartWidth = (data.D.length || 0) * 60;
            wrapEl.style.width = `${chartWidth}px`;
        }

        if (contEl && width > 0) {
            if (currentYearMonth !== currentYM) {
                contEl.scrollLeft = 0;
            } else {
                const cur_spos = width / 60;
                const ne_spos = Math.round((crr_date_value - cur_spos) * 60);
                contEl.scrollLeft = Math.max(0, ne_spos);
            }
        }
    });

    // Resize Observer for Scroll Container
    createEffect(() => {
        const el = container();
        if (!el) return;
        const observer = new ResizeObserver((entries) => {
            setSiz(entries[0].contentRect.width);
        });
        observer.observe(el);
        onCleanup(() => observer.disconnect());
    });

    // ----------------------------------------------------
    // ECharts Line Chart Initialization (Current Month)
    // ----------------------------------------------------
    createEffect(() => {
        const el = chartTarget();
        if (!el) return;

        const chart = echarts.init(el);

        createEffect(() => {
            const data = neuroData();
            if (!data.D || data.D.length === 0) return;

            chart.setOption({
                tooltip: { trigger: "axis" },
                grid: {
                    left: 0,
                    right: 0,
                    top: 10,
                    bottom: 25,
                },
                xAxis: {
                    type: "category",
                    boundaryGap: false,
                    data: data.D,
                    axisLine: { show: false },
                    axisTick: { show: false },
                },
                yAxis: {
                    type: "value",
                    show: false,
                },
                series: [
                    {
                        name: "Expense",
                        type: "line",
                        silent: true,
                        data: data.E,
                        smooth: 0.4,
                        showSymbol: true,
                        symbolSize: 6,
                        lineStyle: { color: "rgba(255,84,84,1)", width: 2 },
                        itemStyle: { color: "rgba(255,84,84,1)" },
                        areaStyle: { color: "rgba(255,84,84,0.3)" },
                    },
                    {
                        name: "Income",
                        type: "line",
                        silent: true,
                        data: data.I,
                        smooth: 0.4,
                        showSymbol: true,
                        symbolSize: 6,
                        lineStyle: { color: "rgb(143, 255, 105)", width: 2 },
                        itemStyle: { color: "rgb(143, 255, 105)" },
                        areaStyle: { color: "rgba(165, 255, 124, 0.5)" },
                    },
                ],
            });
        });

        const chartResizeObserver = new ResizeObserver(() => chart.resize());
        chartResizeObserver.observe(el);

        onCleanup(() => {
            chartResizeObserver.disconnect();
            chart.dispose();
        });
    });

    // ----------------------------------------------------
    // ECharts Bar Chart Initialization (6 Months Summary)
    // ----------------------------------------------------
    createEffect(() => {
        const el = barChartTarget();
        if (!el) return;

        const chart = echarts.init(el);

        createEffect(() => {
            const data = sixMOverview();
            if (!data || !data.M || data.M.length === 0) return;

            chart.setOption({
                tooltip: {
                    trigger: "axis",
                    axisPointer: { type: "shadow" },
                },
                grid: {
                    left: 0,
                    right: 0,
                    top: 10,
                    bottom: 25,
                },
                xAxis: {
                    type: "category",
                    data: data.M,
                    axisLine: { show: false },
                    axisTick: { show: false },
                    splitLine: { show: false },
                },
                yAxis: {
                    type: "value",
                    axisLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { show: false },
                    splitLine: { show: false },
                },
                series: [
                    {
                        name: "Income",
                        type: "bar",
                        data: data.I,
                        barMinHeight: 3,
                        itemStyle: {
                            color: "rgba(127, 255, 81, 0.6)",
                            borderRadius: [6, 6, 0, 0],
                        },
                    },
                    {
                        name: "Expense",
                        type: "bar",
                        data: data.E,
                        barMinHeight: 3,
                        itemStyle: {
                            color: "rgba(255, 77, 77, 0.6)",
                            borderRadius: [6, 6, 0, 0],
                        },
                    },
                ],
            });
        });

        const chartResizeObserver = new ResizeObserver(() => chart.resize());
        chartResizeObserver.observe(el);

        onCleanup(() => {
            chartResizeObserver.disconnect();
            chart.dispose();
        });
    });

    const { menu_expense, setDockPadding } = useHook();

    onMount(() => setDockPadding(true));

    onCleanup(() => setDockPadding(false));

    return (

        <>

            <Portal mount={document.getElementById("m-root")!}>
                <Dock_Mobile >
                    <div
                        class="grid w-full h-full gap-2 items-center"
                        style={{ "grid-template-columns": `repeat(${menu_expense().length}, minmax(0, 1fr))` }}
                    >
                        {menu_expense().map((item) => (
                            <A
                                href={`/e/${item.menu}`}
                                classList={{
                                    "flex flex-col items-center justify-center rounded-full gap-1 text-xs sm:text-sm font-medium w-full h-full text-center": true,
                                    "bg-linear-to-r from-lime-200 to-lime-300 text-gray-800":
                                        item.menu === "overview",
                                }}
                            >
                                {item.icon()}
                                <span class="truncate w-full px-1">
                                    {item.menu.charAt(0).toUpperCase() + item.menu.slice(1)}
                                </span>
                            </A>
                        ))}
                    </div>
                </Dock_Mobile>
                <AddTransaction
                    showAddTransactionModal={showAddTransactionModal}
                    setShowAddTransactionModal={setShowAddTransactionModal}
                    onSuccess={(transaction) => {
                        // Update the transaction data in the hook
                        setTransactionData(prev => [transaction, ...prev]);
                    }}
                />
                <EditTransaction
                    showEditTransactionModal={() => showEditTransactionModal().show}
                    setShowEditTransactionModal={setShowEditTransactionModal}
                    data={() => {
                        const transaction = xtransactions().find(t => t.uid === showEditTransactionModal().uid);
                        return {
                            id: transaction?.uid || "",
                            type: transaction?.type || "expense",
                            title: transaction?.title || "",
                            amount: String(transaction?.amount) || "",
                            date: transaction?.date || "",
                            category: transaction?.category || "",
                            category_id: transaction?.category_id || "NA"
                        };
                    }}

                    onSuccess={(transaction) => {
                        setTransactionData(prev => prev.map(t => t.uid === transaction.uid ? transaction : t));
                    }}
                />
                <DeleteModal
                    showDeleteModal={() => showDeleteModal().show}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={showDeleteModal().uid}
                    delete_msg="Deleting Transaction..."
                    href='/api/expense.php?k=delete-transaction'
                    onSuccess={() => {
                        setTransactionData(prev => prev.filter(t => t.uid !== showDeleteModal().uid));
                        setShowDeleteModal({ uid: "", show: false });
                    }}
                />
            </Portal>

            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex flex-row justify-between items-center gap-2 mb-4">
                    <div class="min-w-0 flex-1 mr-1">
                        <h1 class="text-xl sm:text-2xl md:text-2xl font-bold text-base-content/90 tracking-tight">
                            Overview
                        </h1>
                        <p class="text-base-content/60 text-xs sm:text-sm mt-0.5 truncate">
                            Quick overview of your expenses and revenue.
                        </p>
                    </div>

                    <MonthPicker
                        class="w-auto shrink-0"
                        value={yearMonth()}
                        onChange={(ym) => {
                            setFetch(true);
                            setYearMonth(ym);
                        }}
                    />
                </div>

                <Show when={expenseState() === "FETCHING"}>
                    <div class="flex items-center justify-center py-20 px-4 text-center bg-theme-cs-content rounded-2xl border border-dashed border-base-content/5 mt-6">
                        <div class="bg-gray-50 p-4 rounded-full mb-4">
                            <Grid2x2Plus size={32} class="text-gray-400" />
                        </div>
                        <h3 class="text-lg font-semibold text-gray-900 mb-1">Fetching transactions...</h3>
                        <p class="text-gray-500 max-w-sm mb-6">Please wait while we retrieve your transaction data.</p>
                    </div>
                </Show>

                <Show when={expenseState() === "FETCHED"}>
                    <div class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4">
                        <OvCard
                            title="Revenue"
                            type="I"
                            symbol="৳"
                            value={overview().data.revenue.toLocaleString()}
                            lastMonthValue={overview().prevData.revenue.toLocaleString()}
                            change={overview().revenueChange.percent}
                            changeType={overview().revenueChange.type}
                            icon={<ArrowUp class="w-4 h-4" />}
                        />
                        <OvCard
                            title="Income"
                            type="I"
                            symbol="৳"
                            value={overview().data.income.toLocaleString()}
                            lastMonthValue={overview().prevData.income.toLocaleString()}
                            change={overview().incomeChange.percent}
                            changeType={overview().incomeChange.type}
                            icon={<TrendingUp class="w-4 h-4" />}
                        />
                        <OvCard
                            title="Expenses"
                            type="E"
                            symbol="৳"
                            value={overview().data.expense.toLocaleString()}
                            lastMonthValue={overview().prevData.expense.toLocaleString()}
                            change={overview().expenseChange.percent}
                            changeType={overview().expenseChange.type}
                            icon={<TrendingDown class="w-4 h-4" />}
                        />
                        <OvCard
                            title="Transactions"
                            type="I"
                            symbol=""
                            value={overview().data.transactions.toLocaleString()}
                            lastMonthValue={overview().prevData.transactions.toLocaleString()}
                            change={overview().transactionsChange.percent}
                            changeType={overview().transactionsChange.type}
                            icon={<IterationCw class="w-4 h-4" />}
                        />
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 mt-3">
                        {/* Current Month Data Chart (Line) */}
                        <div class="border border-base-content/5 rounded-xl p-4 bg-base-100">
                            <div class="w-full flex justify-between items-center">
                                <span class="font-satoshi font-semibold text-base text-base-content/80">
                                    Current Income & Expense Data
                                </span>
                                <div class="flex gap-3">
                                    <div class="p-2 rounded-field bg-base-200 text-xs font-satoshi font-semibold">
                                        1M
                                    </div>
                                </div>
                            </div>

                            <div class="w-full flex items-center gap-3">
                                <span class="font-satoshi text-sm font-medium text-base-content/60">
                                    with Comparison
                                </span>
                            </div>

                            <div
                                ref={setContainer}
                                class="w-full h-68 flex items-center overflow-x-auto scrollbar-hide"
                            >

                                <div ref={setWrapper} class="shrink-0 h-full relative">
                                    <div ref={setChartTarget} class="w-full h-full"></div>
                                </div>

                            </div>
                        </div>

                        {/* Financial Summary Chart (Bar) */}
                        <div class="border border-base-content/5 rounded-xl p-4 bg-base-100">
                            <div class="w-full flex justify-between items-center">
                                <span class="font-satoshi font-semibold text-base text-base-content/80">
                                    Financial Summary:
                                </span>
                                <div class="p-2 rounded-field bg-base-200 text-xs font-satoshi font-semibold">
                                    6M
                                </div>
                            </div>

                            <div class="w-full flex justify-between items-center">
                                <span class="font-satoshi text-sm font-medium text-base-content/60">
                                    Income & Expense Breakdown
                                </span>
                            </div>

                            <div class="w-full h-68">
                                {/* Injected ECharts Bar Chart target */}
                                <div ref={setBarChartTarget} class="w-full h-full"></div>
                            </div>
                        </div>
                    </div>


                    <div class='my-3 flex items-center justify-between'>
                        <span class="text-xl font-satoshi-medium font-medium">
                            Recent Transactions
                        </span>
                        <button class="flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200"
                            onClick={() => setShowAddTransactionModal(true)}>
                            <Plus size={16} />
                            <span>Add</span>
                        </button>
                    </div>


                    <div class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
                        {xtransactions().length > 0 ? (
                            <For each={xtransactions()}>
                                {(transaction) => (
                                    <TransactionCard
                                        uid={transaction.uid}
                                        type={transaction.type}
                                        title={transaction.title}
                                        amount={transaction.amount}
                                        date={transaction.date}
                                        category={
                                            transaction.category_id === "NA"
                                                ? "Default Category"
                                                : xcategories().find((c) => String(c.uid) === transaction.category_id)?.cat_name ??
                                                transaction.category
                                        }
                                        onEdit={() => {
                                            setShowEditTransactionModal({
                                                uid: transaction.uid,
                                                show: true
                                            });
                                        }}
                                        onDelete={() => {
                                            setShowDeleteModal({
                                                uid: transaction.uid,
                                                show: true
                                            });
                                        }}
                                    />
                                )}
                            </For>
                        ) : (
                            <div class="flex col-span-1 md:col-span-2 2xl:col-span-3 items-center font-satoshi-medium justify-center h-40 font-medium">
                                No Recent Transactions.
                            </div>
                        )}
                    </div>


                </Show>
            </div>
        </>
    );
};

export default ExpenseOverview;