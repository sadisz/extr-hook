import axios from "axios";
import { createContext, createSignal, onMount, Show, useContext, type Accessor, type ParentComponent, type Setter } from "solid-js";
import loadingAnim from '../../assets/loading.json';
import { DotLottieSolid } from "@lottiefiles/dotlottie-solid";

type ZContextType = {
    prod_data: any;
    prState: Accessor<string>;
    setPrState: Setter<string>;
    stockData: Accessor<any[]>;
    setStockData: Setter<any[]>;
    sells: Accessor<any[]>;
    setSells: Setter<any[]>;
    proSells: Accessor<any[]>;
    setProSells: Setter<any[]>;
    sharedSells: Accessor<any[]>;
    setSharedSells: Setter<any[]>;
    profiles: Accessor<any[]>;
    setProfiles: Setter<any[]>;

};

const ZContext = createContext<ZContextType>();

export const ZProvider: ParentComponent<{ prod_data: any }> = (props) => {

    const [prState, setPrState] = createSignal("IDLE");
    const [stockData, setStockData] = createSignal([] as any[]);
    const [sells, setSells] = createSignal([] as any[]);
    const [proSells, setProSells] = createSignal([] as any[]);
    const [sharedSells, setSharedSells] = createSignal([] as any[]);
    const [profiles, setProfiles] = createSignal([] as any[]);



    const retrievePData = async () => {

        setPrState("FETCHING");

        await axios.post('/api/prod.php?k=data',
            {
                accid: props.prod_data.product_sid
            },
            {
                withCredentials: true
            }
        )
            .then(response => {
                if (response.data.status) {
                    setStockData(response.data.stocks);
                    setSells(
                        response.data.sells.sort(
                            (a: { exp_date: string | number | Date; }, b: { exp_date: string | number | Date; }) =>
                                new Date(a.exp_date).getTime() -
                                new Date(b.exp_date).getTime()
                        )
                    );
                    
                    setProSells(
                        response.data.pro_sells.sort(
                            (a: { exp_date: string | number | Date; }, b: { exp_date: string | number | Date; }) =>
                                new Date(a.exp_date).getTime() -
                                new Date(b.exp_date).getTime()
                        )
                    );
                    setSharedSells(response.data.shared_sells);
                    setProfiles(response.data.profiles);
                    setPrState("SUCCESS");
                } else {
                    setPrState("ERROR");
                }
            })
            .catch(error => {
                console.error('Error retrieving categories:', error);
                setPrState("ERROR");
            });

    }

    onMount(() => {
        retrievePData();
    });

    return (
        <ZContext.Provider value={{ prod_data: props.prod_data, prState,
         setPrState, stockData, setStockData, sells, setSells, proSells, setProSells,
         sharedSells, setSharedSells, profiles, setProfiles }}>
            <Show when={prState() === "FETCHING"} fallback={props.children}>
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
        </ZContext.Provider>
    );
};

export function useZContext() {
    const context = useContext(ZContext);

    if (!context) {
        throw new Error("useZ must be used within a ZProvider");
    }

    return context;
}