import { For } from "solid-js";
import { Trash } from "lucide-solid";

import { ProfileCard } from "./profilecard";
import FadeBox from "./fadebox";

type SharedSellsCardProps = {
    uid: number;
    stock_id: number;
    email: string;
    pass: string;
    name: string;
    phone: string;
    profiles: any[];
    profile_count: number;
    onManageProfile: (uid: number) => void;
    onDeleteSharedSell: (uid: number) => void;
};

export const SharedSellsCard = (props: SharedSellsCardProps) => {

    const slotUsed = () => props.profiles.length;
    const slotTotal = props.profile_count;
    const phone = () => props.phone || "None";

    return (
        <div class="border border-base-content/5 rounded-xl w-full bg-base-100">
            <div class="card-body px-3.5 py-2.5">
                <div class="flex items-center justify-between my-1">
                    <div>
                        <div class="mr-1 select-none truncate border border-base-content/5 px-2 py-1 rounded-full text-xs font-semibold text-center bg-blue-200 text-blue-900">
                            SLOT {slotTotal} / {slotTotal - slotUsed()}
                        </div>
                    </div>

                    <button
                        class="btn btn-sm btn-circle btn-ghost bg-base-200"
                        onClick={() => props.onDeleteSharedSell(props.uid)}
                    >
                        <Trash class="h-4 w-4" />
                    </button>
                </div>

                <div class="grid grid-cols-2 gap-x-4 gap-y-4">
                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Email
                        </span>
                        <FadeBox text={props.email} />
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Password
                        </span>
                        <FadeBox text={props.pass} />
                    </div>

                    <div class="flex flex-col">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Name
                        </span>
                        <FadeBox text={props.name} />
                    </div>

                    <div class="flex flex-col items-end">
                        <span class="flex-1 text-base-content/60 text-[14px] select-none">
                            Phone
                        </span>
                        <FadeBox text={phone()} />
                    </div>
                </div>

                <div class="my-1">
                    <button
                        class="btn flex items-center rounded-full w-full bg-blue-200 text-blue-900 border-none"
                        onClick={() => props.onManageProfile(props.uid)}
                    >
                        Manage Profile
                    </button>
                </div>

                <For each={props.profiles}>
                    {(item) => (
                        <ProfileCard
                            pname={item.pname}
                            status={item.status}
                            platform={item.platform}
                            tv={item.tv}
                            price={item.price}
                            cs={item.cs_name}
                            expire_date={item.expire_date}
                        />
                    )}
                </For>
            </div>
        </div>
    );
};