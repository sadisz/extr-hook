import { createEffect, createSignal, Show } from "solid-js";
import ModalContainer from "../../../../components/ModalContainer";
import Profiles from "./profiles";
import AddProfiles from "./add_profile";
import EditProfiles from "./edit_profile";
import { Portal } from "solid-js/web";
import DeleteModal from "../../../../components/DeleteModal";
import { useZContext } from "../../ZContext";

type ProfileManagerProps = {
    showProfileManager: () => boolean;
    setShowProfileManager: (value: boolean) => void;
    maxProfiles: number;
    sells_id: number;
    accid: string;
    stock_id: string;
    price: string;
    price_tv: string;
};

const ProfileManager = (props: ProfileManagerProps) => {

    const [state, setState] = createSignal("");



    createEffect(() => {
        if (props.showProfileManager()) {
            setState("profiles");
        }
    });

    const resetState = () => {
        setTimeout(() => {
            setState("");
        }, 260);
    };

    const [editUID, setEditUID] = createSignal<number | null>(null);
    const [showDeleteModal, setShowDeleteModal] = createSignal(false);
    const [deleteUID, setDeleteUID] = createSignal<number | null>(null);

    const { setProfiles } = useZContext();


    return (
        <>

            <Portal mount={document.getElementById("m-root")!}>
                <>
                    <DeleteModal
                        showDeleteModal={() => showDeleteModal()}
                        setShowDeleteModal={setShowDeleteModal}
                        idToDelete={deleteUID() !== null ? String(deleteUID()) : ""}
                        href='/api/prod.php?k=deleteprofile'
                        delete_msg="Deleting Profile..."
                        onSuccess={() => {
                            setProfiles((prev) => prev.filter((p) => p.uid !== deleteUID()));
                            setDeleteUID(null);
                            setShowDeleteModal(false);
                        }}
                    />
                </>
            </Portal>
            <ModalContainer isOpen={props.showProfileManager()} onClose={() => {
                props.setShowProfileManager(false);
            }
            }>
                <>
                    <Show when={state() === "profiles"}>
                        <Profiles maxProfiles={props.maxProfiles}
                            sells_id={props.sells_id}
                            onClose={() => {
                                props.setShowProfileManager(false);
                                resetState();
                            }}
                            onEditProfile={(uid: number) => {
                                setEditUID(uid);
                                setState("edit_profile");
                            }}
                            onDeleteProfile={(uid: number) => {
                                setDeleteUID(uid);
                                setShowDeleteModal(true);
                            }}
                            
                            onAddProfile={() => setState("add_profile")}

                        />
                    </Show>
                    <Show when={state() === "add_profile"}>
                        <AddProfiles
                            price={props.price}
                            price_tv={props.price_tv}
                            accid={props.accid}
                            stock_id={props.stock_id}
                            sells_id={props.sells_id}
                            onClose={() => {
                                setState("profiles");
                            }}
                            onSuccess={() => {
                                setState("profiles");
                            }}
                        />
                    </Show>
                    <Show when={state() === "edit_profile"}>
                        <EditProfiles
                            editUID={editUID()!}
                            onClose={() => {
                                setState("profiles");
                            }}
                            onSuccess={() => {
                                setState("profiles");
                            }}
                        />
                    </Show>
                </>
            </ModalContainer>
        </>
    );
};

export default ProfileManager;