import { X } from 'lucide-solid';
import { createMemo, For } from 'solid-js';
import { useHook } from '../../../../context/HookProvider';
import { useZContext } from '../../ZContext';
import { PMCARD } from './pm_card';

type ProfilesProps = {
    maxProfiles: number;
    sells_id: number;
    onClose: () => void;
    onAddProfile: () => void;
    onEditProfile?: (uid: number) => void;
    onDeleteProfile?: (uid: number) => void;
}

interface NFProfile_X {
    uid: number;
    stock_id: number;
    sells_id: number;
    cs_token: string;
    pname: string;
    pin: string;
    tv: number;
    status: string;
    platform: string;
    price: number;
    expire_date?: string;
}


const Profiles = (props: ProfilesProps) => {

    const { customerData } = useHook();
    const { profiles } = useZContext();

    const data = createMemo(() => {
        const profilesMap = (profiles() || []).reduce<Record<number, NFProfile_X[]>>(
            (acc, p) => {
                const id = Number(p.sells_id);
                (acc[id] ??= []).push(p);
                return acc;
            },
            {}
        );

        const sellProfiles =
            props.sells_id != null
                ? (profilesMap[Number(props.sells_id)] ?? [])
                : [];

        const customerMap = customerData();

        const profile = sellProfiles.map((p: any) => {
            const customer = customerMap.find(c => c.uid === Number(p.cs_token));
            const cs_name = customer ? customer.name : "None";

            return {
                ...p,
                cs_name: cs_name,
            };
        });

        return profile;
    });


    return (
        <div class="p-4">
            {/* Title Section */}
            <div class="flex items-center justify-between pb-1">
                <div class="flex items-center gap-2">
                    <span class="text-lg font-semibold">Profile manager</span>
                    <span class="select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center bg-lime-200 text-lime-900">SLOT {props.maxProfiles} / {props.maxProfiles - data().length}</span>

                </div>

                <button class="btn shadow-none border-0 btn-circle btn-sm"
                    onClick={() => props.onClose && props.onClose()}
                >
                    <X class="w-5 h-5" />
                </button>
            </div>

            {/* Content Form */}
            <div class="overflow-y-auto max-h-[70dvh] md:max-h-[55dvh] scrollbar-hide">
                <div class="flex flex-col items-center gap-2 mb-2 w-full">

                    <For
                        each={data()}
                        fallback={
                            <div class='w-full text-center flex items-center justify-center h-32 mt-4 font-semibold text-base-content/80'>
                                No Profiles Found
                            </div>
                        }
                    >
                        {(item) => (
                            <PMCARD
                                uid={item.uid}
                                pn={item.pname}
                                pin={item.pin}
                                platform={item.platform}
                                price={item.price}
                                cs={item.cs_name}
                                exp={item.expire_date}
                                status={item.status}
                                tv={item.tv}
                                onEdit={() => {
                                    if (props.onEditProfile) {
                                        props.onEditProfile(item.uid);
                                    }
                                }}
                                onDelete={() => {
                                    if (props.onDeleteProfile) {
                                        props.onDeleteProfile(item.uid);
                                    }
                                }}
                            />
                        )}
                    </For>

                </div>

            </div>

            {/* Footer Buttons */}
            <div class="flex justify-end mt-2 gap-1.5 pt-1">
                <button
                    class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm bg-linear-to-r from-base-100 to-base-200 border border-base-content/5 text-base-content rounded-full px-3.5 md:px-5 gap-1.5 shrink-0 font-medium transition-all duration-150 active:scale-95 active:shadow-none"
                    onClick={() => props.onClose && props.onClose()}
                >
                    Close
                </button>
                <button
                    class="flex-1 flex flex-row h-10 md:h-10 items-center justify-center text-sm
                            bg-linear-to-r from-lime-200 to-lime-300 text-gray-800
                            rounded-full px-4 md:px-5 gap-1.5 shrink-0
                            border border-base-content/5 font-medium
                            transition-all duration-150
                            active:scale-95
                            disabled:opacity-60
                            disabled:active:scale-100"
                    onClick={() => {
                        props.onAddProfile();
                    }}
                    disabled={data().length >= props.maxProfiles}
                >
                    Add Profile
                </button>
            </div>
        </div>
    );
};

export default Profiles;