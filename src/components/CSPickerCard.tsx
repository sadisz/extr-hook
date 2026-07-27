type CSPickerCardProps = {
    cus_name: string;
    cus_contact: string;
    cus_token: string;
    cus_platform: string;
    onPick?: (token: string, name: string, platform: string) => void;
};

export default function CSPickerCard(props: CSPickerCardProps) {
    return (
        <div
            class="rounded-xl bg-base-100 w-full hover:bg-base-200/90 active:bg-base-200/90 border border-base-content/5"
            onClick={() =>
                props.onPick?.(
                    props.cus_token,
                    props.cus_name,
                    props.cus_platform
                )
            }
        >
            <div class="card-body p-3">
                <div class="grid grid-cols-[auto_1fr] items-center gap-3">

                    <div class="h-12 w-12 flex items-center justify-center bg-linear-to-r from-lime-300 to-lime-200 rounded-full">
                        <span class="text-2xl">
                            {props.cus_name.charAt(0).toUpperCase()}
                        </span>
                    </div>


                    <div class="min-w-0">
                        <div class="flex items-center justify-between">
                            <span class="card-title font-satoshi-medium text-base font-medium truncate block">
                                {props.cus_name}
                            </span>

                            <div class="flex items-center rounded-full p-1">
                                {props.cus_platform === "Telegram" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 text-blue-400"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        {/* Telegram path */}
                                    </svg>
                                ) : props.cus_platform === "WhatsApp" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 text-green-400"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        {/* WhatsApp path */}
                                    </svg>
                                ) : props.cus_platform === "Facebook" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 text-blue-400"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        {/* Facebook path */}
                                    </svg>
                                ) : props.cus_platform === "Website" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 text-blue-300"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        {/* Website path */}
                                    </svg>
                                ) : props.cus_platform === "Others" ? (
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-5 w-5 text-orange-300"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                    >
                                        {/* Others path */}
                                    </svg>
                                ) : null}
                            </div>
                        </div>

                        <div>
                            <span class="text-sm text-base-content/70 font-satoshi-medium font-medium">
                                {props.cus_contact}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}