import { Grid2x2, Plus, Search } from "lucide-solid";
import { createMemo, createSignal, Show } from "solid-js";
import { Portal } from "solid-js/web";
import CreateProduct from "./modal/create_product";
import { useHook } from "../../context/HookProvider";
import ProductCard from "./components/product_card";
import WindowVirtualizer from "../../components/WindowVirtualizer";
import { useScreen } from "../../utils/useScreen";
import { useNavigate } from "@solidjs/router";
import DeleteModal from "../../components/DeleteModal";
import EditProduct from "./modal/edit_product";

const Products = () => {

    const { productsData, setProductsData } = useHook();
    const navigate = useNavigate();

    const [showCreateProductModal, setCreateProductModal] = createSignal(false);
    const layout = useScreen({ xs: 1, sm: 2, 'xl': 3 }, 1);
    const [search, setSearch] = createSignal("");

    const [showDeleteModal, setShowDeleteModal] = createSignal(false);
    const [deleteID, setDeleteID] = createSignal("");

    const [showEditProductModal, setShowEditProductModal] = createSignal({ uid: "", show: false });

    const scrollToBottom = () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
        });
    }

    const xproducts = createMemo(() => {
        const q = search().trim().toLowerCase();
        const products = productsData() ?? [];

        if (!q) return products;

        return products.filter((item) => {
            try {
                const p = JSON.parse(item.data);

                return (
                    (p.name ?? "").toLowerCase().includes(q) ||
                    (p.description ?? "").toLowerCase().includes(q) ||
                    (item.sid ?? "").toLowerCase().includes(q)
                );
            } catch {
                return false;
            }
        });
    });

    return (
        <>
            <Portal mount={document.getElementById("m-root")!}>

                <CreateProduct
                    showCreateProductModal={showCreateProductModal}
                    setCreateProductModal={setCreateProductModal}
                    onSuccess={(prd_data) => {
                        setProductsData(prev => [...prev, prd_data]);
                        scrollToBottom();
                    }}
                />

                <EditProduct
                    showEditProductModal={() => showEditProductModal().show}
                    setEditProductModal={setShowEditProductModal}
                    id={showEditProductModal().uid}
                    icon={xproducts().find(p => p.id === showEditProductModal().uid)?.icon ?? ""}
                    data={createMemo(() => {
                        const product = productsData().find(
                            p => p.id === showEditProductModal().uid
                        );

                        return product
                            ? JSON.parse(product.data)
                            : {
                                name: "",
                                description: "",
                                packages: [],
                                api: [],
                            };
                    })}
                    onSuccess={(updatedProduct) => {
                        setProductsData(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
                    }}
                />

                <DeleteModal
                    showDeleteModal={() => showDeleteModal()}
                    setShowDeleteModal={setShowDeleteModal}
                    idToDelete={deleteID()}
                    href='/api/product.php?k=deleteprod'
                    delete_msg="Deleting Product..."
                    onSuccess={() => {
                        setProductsData(prev => prev.filter(p => p.sid !== deleteID()));
                        setShowDeleteModal(false);
                        setDeleteID("");
                    }}
                />

            </Portal>
            <div class="w-full px-4 md:px-8 py-4">
                <div class="flex items-center justify-between gap-4 mb-4">
                    <div>
                        <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                            Products
                        </h1>
                        <p class="text-xs sm:text-sm text-base-content/60">
                            Manage your products and their details here.
                        </p>
                    </div>

                    <button class="flex flex-row md:hidden h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-300 active:shadow-none"
                        onClick={() => setCreateProductModal(true)}
                    >
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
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
                    <button class="hidden md:flex flex-row h-10 bg-base-100 items-center justify-center gap-1.5 rounded-full border border-base-content/8 px-4 lg:px-5 text-xs lg:text-sm font-medium transition-all duration-150 active:bg-base-200 active:shadow-none"
                        onClick={() => setCreateProductModal(true)}
                    >
                        <Plus size={16} />
                        <span>Add</span>
                    </button>
                </div>

                <div class="w-full">
                    <WindowVirtualizer arr={xproducts()} columnCount={layout()} cardHeight={256} gap={12} PT={0}>
                        {(data) => (
                            <ProductCard
                                data={data.data}
                                icon={data.icon}
                                id={data.id}
                                sid={data.sid}
                                onClick={() => {
                                    navigate("/p/" + data.sid);

                                }}

                                onEdit={() => {
                                    setShowEditProductModal({ uid: data.id, show: true });
                                }}

                                onDelete={() => {
                                    setShowDeleteModal(true);
                                    setDeleteID(data.sid);
                                }}
                            />
                        )}
                    </WindowVirtualizer>
                </div>
                <Show when={xproducts().length === 0}>
                    <div class="flex flex-col items-center justify-center w-full h-56 rounded-2xl border border-base-300/60 bg-base-200/30 text-center px-6">
                        <div class="flex items-center justify-center w-16 h-16 rounded-full bg-base-300/50 mb-4">
                            <Grid2x2 class="w-8 h-8 text-base-content/50" />
                        </div>

                        <h3 class="text-lg font-semibold text-base-content">
                            No Products Found
                        </h3>

                        <p class="mt-1 text-sm text-base-content/60 max-w-xs">
                            There are currently no new products to display.
                        </p>
                    </div>
                </Show>
            </div>
        </>

    );
};

export default Products;