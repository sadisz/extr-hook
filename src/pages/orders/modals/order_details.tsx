import { TriangleAlert, X } from "lucide-solid";
import ModalContainer from "../../../components/ModalContainer";
import { createEffect, createSignal, For, Show } from "solid-js";
import axios from "axios";
import OrdersDTCard from "../components/ordetailscard";

type OrderDetailProps = {
    id: string;
    show: () => boolean;
    setShow: (show: boolean) => void;
}


const OrderDetails = (props: OrderDetailProps) => {

    const [loading, setLoading] = createSignal(1);

    const [cdata, setCdata] = createSignal({} as any);

    const data = async () => {

        setLoading(1);
        await axios.post('/api/orders.php?k=cdata',
            {
                id: props.id
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    setCdata(response.data.cdata);
                    setLoading(0);
                } else {
                    setLoading(2);
                }
            })
            .catch(() => {
                setLoading(2);
            });

    }

    createEffect(() => {
        if (!props.show()) return;
        data();
    });


    return (
        <ModalContainer
            isOpen={props.show()}
            onClose={() => props.setShow(false)}
        >
            <div class="p-4">

                {/* Title Section*/}
                <div class="flex items-center justify-between pb-1">
                    <span class="text-lg font-semibold">Order Details</span>

                    <button class="btn shadow-none border-0 btn-circle btn-sm"
                        onClick={() => {
                            props.setShow(false);

                        }}

                    >
                        <X class="w-5 h-5" />
                    </button>
                </div>

                <Show when={loading() === 0}>
                    <div class="grid grid-cols-1 gap-2 max-h-[70vh] md:max-h-[65vh] overflow-y-auto scrollbar-hide">
                        <Show when={cdata().length > 0} fallback={
                            <div class='w-full text-center flex items-center justify-center h-32 mt-4 mb-4 font-semibold text-base-content/80'>
                                Order List is empty.
                            </div>
                        }>


                            <For each={cdata()}>
                                {(item) => (
                                    <OrdersDTCard
                                        type={item.type}
                                        email={item.email}
                                        pname={item.pname}
                                        platform={item.platform}
                                        price={item.price}
                                        duration={item.duration}
                                        expDate={item.exp_date}
                                        tv={item.tv}
                                    />
                                )}
                            </For>
                        </Show>

                    </div>

                </Show>
                <Show when={loading() === 1}>
                    <div class="flex flex-col items-center justify-center p-4 my-4">
                        <span class="loading loading-spinner loading-xl"></span>
                        <span class="mt-4 text-md font-medium">
                            Fetching orders...
                        </span>
                    </div>
                </Show>
                <Show when={loading() === 2}>
                    {/* Error */}
                    <div>
                        <div class="flex flex-col items-center justify-center py-2 my-2">
                            <TriangleAlert class="h-10 w-10 text-error" />
                            <span class="mt-4 text-md font-medium text-center">
                                {"Unable to fetch order details."}
                            </span>

                        </div>
                        <button class="w-full flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                            onClick={() => {
                                data();
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </Show>
            </div>
        </ModalContainer>
    )
}

export default OrderDetails;