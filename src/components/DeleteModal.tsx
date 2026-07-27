import { Trash2, TriangleAlert, X } from "lucide-solid";
import ModalContainer from "./ModalContainer";
import { createSignal, Show } from "solid-js";
import axios from "axios";



const DeleteModal = (props: {
    href: string; showDeleteModal: () => boolean;
    setShowDeleteModal: (show: boolean) => void;
    idToDelete: string;
    onSuccess: (id: string) => void;
    delete_msg: string;
}) => {

    const [state, setState] = createSignal(0);

    const resetState = () => {
        setTimeout(() => {
            setState(0);
        }, 300);
    }


    const reqDel = async () => {
        if (!props.showDeleteModal()) return;
        setState(1);
        await axios.post(props.href,
            {
                del_id: props.idToDelete
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    props.onSuccess(props.idToDelete);
                    resetState();
                } else {
                    setState(2);
                }
            })
            .catch(() => {
                setTimeout(() => {
                    setState(2);
                }, 600);
            });

    }


    return (
        // Removed the "()" from props.showDeleteModal
        <ModalContainer isOpen={props.showDeleteModal()} onClose={() => props.setShowDeleteModal(false)}>
            <div class="p-4">
                <div class="flex items-center justify-between px-0">
                    <span class="text-lg font-semibold">Delete Item</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setShowDeleteModal(false);
                            resetState();
                        }}
                        disabled={state() === 1}
                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>
                <Show when={state() === 0}>
                    <div class="flex flex-col items-center justify-center py-3 my-2">
                        <Trash2 class="h-10 w-10 text-error" />
                        <span class="mt-4 text-md font-satoshi-medium font-medium text-center">
                            Are you sure you want to delete this?
                        </span>
                    </div>

                    <div class="flex justify-end mt-3 gap-1.5">
                        <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => { props.setShowDeleteModal(false); resetState(); }}>
                            Cancel
                        </button>

                        {/* 2. Fixed: Now hands the stored ID back to the confirm function */}
                        <button class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => reqDel()}
                            disabled={!props.showDeleteModal()}
                        >
                            Confirm
                        </button>
                    </div>
                </Show>

                {/* Loading */}
                <Show when={state() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                           {props.delete_msg}
                        </span>
                    </div>
                </Show>
                <Show when={state() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {"An error occurred while deleting the item. Please try again."}
                            </span>

                        </div>
                        <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none" onClick={() => reqDel()}>
                            Try Again
                        </button>
                    </div>
                </Show>

            </div>
        </ModalContainer>
    );
}

export default DeleteModal;