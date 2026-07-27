import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Grid2x2, Plus } from 'lucide-solid';
import { Portal } from 'solid-js/web';
import { useHook } from '../../context/HookProvider.tsx';
import CategoryCard from './components/CategoryCard.tsx';
import CreateCategoryModal from './modals/create_category.tsx';
import WindowVirtualizer from '../../components/WindowVirtualizer.tsx';
import { useScreen } from '../../utils/useScreen.tsx';
import DeleteModal from '../../components/DeleteModal.tsx';
import EditCategoryModal from './modals/edit_category.tsx';
import Dock_Mobile from '../../ux/dock_mobile.tsx';
import { A } from '@solidjs/router';


const ExpenseCategories = () => {

    const { expenseCategories, setExpenseCategories } = useHook();
    const [showDeleteModal, setShowDeleteModal] = createSignal({ id: "N", c: false });
    const [showEditCategoryModal, setShowEditCategoryModal] = createSignal({ id: "N", c: false });
    const [showAddCategoryModal, setShowAddCategoryModal] = createSignal(false);

    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);
    const xcategories = () => expenseCategories() || [];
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
                                        item.menu === "categories",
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

                <CreateCategoryModal
                    showAddCategoryModal={showAddCategoryModal}
                    setShowAddCategoryModal={setShowAddCategoryModal}
                    onSuccess={(category) => {
                        setExpenseCategories(prev => [category, ...prev]);
                    }}
                />

                <DeleteModal
                    showDeleteModal={() => showDeleteModal().c}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={showDeleteModal().id}
                    delete_msg="Deleting Category..."
                    href='/api/expense.php?k=delete-category'
                    onSuccess={() => {
                        setExpenseCategories(prev => prev.filter(cat => cat.uid !== showDeleteModal().id));
                        setShowDeleteModal({ id: "", c: false });
                    }}
                />
                <EditCategoryModal
                    data={() => {
                        const category = xcategories().find(cat => cat.uid === showEditCategoryModal().id);
                        return {
                            uid: category?.uid || "",
                            cat_type: category?.cat_type || "income",
                            cat_name: category?.cat_name || "",
                            cat_amount: String(category?.cat_amount) || ""
                        };

                    }}
                    showEditCategoryModal={() => showEditCategoryModal().c}
                    setShowEditCategoryModal={setShowEditCategoryModal}
                    onSuccess={(category) => {
                        setExpenseCategories(prev => prev.map(cat => cat.uid === category.uid ? category : cat));
                        setShowEditCategoryModal({ id: "", c: false });
                    }}
                />
            </Portal>

            <div class="w-full px-4 md:px-8 py-4">

                <div class="flex flex-row justify-between items-center gap-2 mb-6">
                    <div>
                        <h1 class="text-xl sm:text-2xl md:text-2xl font-bold text-base-content/90 tracking-tight">
                            Categories
                        </h1>
                        <p class="text-base-content/60 text-xs sm:text-sm mt-0.5">
                            Manage your income and expense categories
                        </p>
                    </div>

                    {/* Mobile: "+ Add" | Tablet/Desktop: "+ Add Transaction" */}
                    <button class="flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200"
                        onClick={() => setShowAddCategoryModal(true)}
                    >
                        <Plus size={16} />
                        <span class="hidden sm:inline">Add Category</span>
                        <span class="sm:hidden">Add</span>
                    </button>
                </div>

                <div class="w-full">
                    <WindowVirtualizer arr={xcategories()} columnCount={layout()} cardHeight={144} gap={12} PT={0}>
                        {(category) => (
                            <CategoryCard
                                type={category.cat_type}
                                title={category.cat_name}
                                amount={category.cat_amount}
                                uid={category.uid}
                                onEdit={(uid) => {
                                    setShowEditCategoryModal({ id: uid, c: true });
                                }}
                                onDelete={(uid) => {
                                    setShowDeleteModal({ id: uid, c: true });
                                }}
                            />
                        )}
                    </WindowVirtualizer>
                </div>


                <Show when={xcategories().length === 0}>
                    <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                        <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                            <Grid2x2 class="w-8 h-8 text-base-content/50" />
                        </div>

                        <h3 class="text-lg font-semibold text-base-content">
                            No Categories Found
                        </h3>

                        <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                            There are currently no categories to display.
                        </p>
                    </div>
                </Show>

            </div>

        </>

    );
};

export default ExpenseCategories;