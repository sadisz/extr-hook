import axios from "axios";
import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, Show } from "solid-js";
import { TriangleAlert, X } from "lucide-solid";


type ErrorStateADDCAT = {
    catName: boolean;
    catAmount: boolean;
};

type props = {
    data: () => { uid: string; cat_type: string; cat_name: string; cat_amount: string };
    showEditCategoryModal: () => boolean;
    setShowEditCategoryModal: (show: boolean) => void; onSuccess: (category: any) => void
}

const EditCategoryModal = (props: props) => {
    //Edit Category Code

    const [catTab, setCatTab] = createSignal("income");
    const [catName, setCatName] = createSignal("");
    const [defaultAmount, setDefaultAmount] = createSignal("");
    const [addCATState, setAddCATState] = createSignal(0);
    const [addCATErrorMessage, setAddCATErrorMessage] = createSignal("");
    const [addCATInputCHECK, setaddCATInputCHECK] = createSignal<Partial<ErrorStateADDCAT>>({});


    createEffect(() => {
        if (props.showEditCategoryModal()) {
            setCatTab(props.data().cat_type);
            setCatName(props.data().cat_name);
            setDefaultAmount(props.data().cat_amount);
        }
    });



    const resetAddCategoryForm = () => {
        setTimeout(() => {
            setCatTab("income");
            setCatName("");
            setDefaultAmount("");
            setAddCATState(0);
            setAddCATErrorMessage("");
            setaddCATInputCHECK({});
        }, 260);
    }

    const addCategory = async () => {

        if (!props.showEditCategoryModal()) return;

        const ve: Partial<ErrorStateADDCAT> = {};
        if (!catName().trim()) {
            ve.catName = true;
        }
        if (!defaultAmount().trim()) {
            ve.catAmount = true;
        }


        if (Object.keys(ve).length > 0) {
            setaddCATInputCHECK(prev => ({ ...prev, ...ve }));
            return;
        }

        setAddCATState(1);

        await axios.post('/api/expense.php?k=edit-category',
            {
                category_name: catName(),
                category_type: catTab(),
                default_amount: defaultAmount(),
                uid: props.data().uid
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    const updatedCategory = {
                        uid: props.data().uid,
                        cat_type: catTab(),
                        cat_name: catName(),
                        cat_amount: defaultAmount()
                    };
                    props.onSuccess(updatedCategory);
                    props.setShowEditCategoryModal(false);
                    resetAddCategoryForm();
                } else {
                    setAddCATState(2);
                    setAddCATErrorMessage(response.data.error);
                }
            })
            .catch(() => {
                setAddCATErrorMessage("An error occurred while editing the category.");
                setTimeout(() => {
                    setAddCATState(2);
                }, 600);

            });

    }

    return (
        <ModalContainer
            isOpen={props.showEditCategoryModal()}
            onClose={() => props.setShowEditCategoryModal(false)}
        >
            <div class="p-4">

                {/* Title Section*/}
                <div class="flex items-center justify-between px-0">
                    <span class="text-lg font-semibold">Edit Category</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setShowEditCategoryModal(false);
                            resetAddCategoryForm();
                        }}
                        disabled={addCATState() === 1}
                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={addCATState() === 0} >

                    {/* Content */}
                    <div>
                        <div
                            role="tablist"
                            class="tabs rounded-full tabs-box tabs-sm flex justify-between mt-3"
                        >
                            <span
                                role="tab"
                                class={`tab rounded-full font-satoshi font-semibold flex-1 ${catTab() === "income" ? "tab-active shadow-xs" : ""
                                    }`}
                                onClick={() => setCatTab("income")}
                            >
                                Income
                            </span>
                            <span
                                role="tab"
                                class={`tab rounded-full font-satoshi font-semibold flex-1 ${catTab() === "expense" ? "tab-active shadow-xs" : ""
                                    }`}
                                onClick={() => setCatTab("expense")}
                            >
                                Expense
                            </span>
                        </div>

                        {/* Form */}
                        <div class="space-y-2 mt-2">
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Category Name
                                </span>
                                <input
                                    value={catName()}
                                    onChange={(e) => {
                                        setCatName(e.target.value);
                                    }}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setaddCATInputCHECK(prev => ({ ...prev, catName: false }));
                                        }
                                    }}
                                    disabled={!props.showEditCategoryModal()}
                                    type="text"
                                    maxLength={28}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${addCATInputCHECK().catName ? "bg-red-300/10" : "bg-base-100"}`}
                                    placeholder="e.g Rent, Groceries"
                                />
                            </div>
                            <div>
                                <span
                                    class="text-sm font-medium"
                                >
                                    Default Amount
                                </span>
                                <input
                                    value={defaultAmount()}
                                    disabled={!props.showEditCategoryModal()}
                                    onChange={(e) => {
                                        setDefaultAmount(e.target.value);
                                    }}
                                    type="text"
                                    inputmode="numeric"
                                    onInput={(e) => {
                                        const target = e.target as HTMLInputElement;
                                        target.value = target.value.replace(/\D/g, "");
                                        if (target.value.length > 10) {
                                            target.value = target.value.slice(0, 10);
                                        }
                                        if (e.currentTarget.value.length > 0) {
                                            setaddCATInputCHECK(prev => ({ ...prev, catAmount: false }));
                                        }
                                    }}
                                    class={`border border-base-content/10 rounded-full bg-base-100 relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm`}
                                    classList={{ "bg-red-300/10": addCATInputCHECK().catAmount }}
                                    placeholder="e.g 499"
                                />
                            </div>
                        </div>

                        <div class="flex justify-end mt-4 gap-1.5">
                            <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => {
                                props.setShowEditCategoryModal(false);
                                resetAddCategoryForm();
                            }}>
                                Cancel
                            </button>
                            <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => addCategory()} disabled={!props.showEditCategoryModal()}>
                                Save
                            </button>
                        </div>
                    </div>
                </Show>

                {/* Loading */}
                <Show when={addCATState() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Editing Category...
                        </span>
                    </div>
                </Show>
                <Show when={addCATState() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {addCATErrorMessage() || "An error occurred while editing the category."}
                            </span>

                        </div>
                        <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => setAddCATState(0)}>
                            Try Again
                        </button>
                    </div>
                </Show>

            </div>
        </ModalContainer>)
}

export default EditCategoryModal;