import { Download, Upload, ShieldCheck, Wallet, Database, CircleAlert, Globe, LogOut } from "lucide-solid";
import { createEffect, createSignal, Show } from "solid-js";
import LButton from "../components/LButton";
import axios from "axios";
import { Portal } from "solid-js/web";
import { useHook } from "../context/HookProvider";

const Settings = () => {

    const [error, setError] = createSignal("");
    const [showError, setShowError] = createSignal(false);

    const { bkashCredentials, setBkashCredentials, cusPanelUrl, setCusPanelUrl } = useHook();

    const [username, setUsername] = createSignal("");
    const [password, setPassword] = createSignal("");
    const [formErrors, setFormErrors] = createSignal({ username: false, password: false });

    const [bkashUsername, setBkashUsername] = createSignal("");
    const [bkashPassword, setBkashPassword] = createSignal("");
    const [bkashAppKey, setBkashAppKey] = createSignal("");
    const [bkashAppSecret, setBkashAppSecret] = createSignal("");

    // New signal for Customer URL
    const [customerUrl, setCustomerUrl] = createSignal("");

    const [revokingSessions, setRevokingSessions] = createSignal(false);
    let fileInput!: HTMLInputElement;

    createEffect(() => {
        setBkashUsername(bkashCredentials()[0]?.username || "");
        setBkashPassword(bkashCredentials()[0]?.password || "");
        setBkashAppKey(bkashCredentials()[0]?.app_key || "");
        setBkashAppSecret(bkashCredentials()[0]?.app_secret || "");
        setCustomerUrl(cusPanelUrl() || "");
    });

    // Dynamic input class helper based on your requested design
    const getInputClass = (hasError: boolean) =>
        `border border-base-content/5 rounded-full relative block w-full px-3 py-2.5 mt-1 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${hasError ? "bg-red-300/10" : "bg-base-100"
        }`;

    const [changingPassword, setChangingPassword] = createSignal(false);

    const showToast = (message: string, duration = 1500) => {
        setShowError(true);
        setError(message);
        setTimeout(() => {
            setShowError(false);
            setError("");
        }, duration);
    };

    const changePassword = async () => {
        setChangingPassword(true);
        try {
            const response = await axios.post("/api/conf.php?k=changepwd", {
                user: username(),
                pass: password()
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                setChangingPassword(false);
                window.location.reload();
            } else {
                showToast("Unable to change password.");
                setChangingPassword(false);
            }
        } catch (err: any) {
            showToast("Unable to change password.");
            setChangingPassword(false);
        }
    };

    const [changingBkashCredentials, setChangingBkashCredentials] = createSignal(false);

    const changeBkashCredentials = async () => {
        setChangingBkashCredentials(true);
        try {
            const response = await axios.post("/api/conf.php?k=changebkash", {
                user: bkashUsername(),
                pass: bkashPassword(),
                app_key: bkashAppKey(),
                app_secret: bkashAppSecret()
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                setBkashCredentials([{
                    uid: 1,
                    username: bkashUsername(),
                    password: bkashPassword(),
                    app_key: bkashAppKey(),
                    app_secret: bkashAppSecret()
                }]);
                showToast("Successfully changed bKash credentials.");
            } else {
                showToast("Unable to change bKash credentials.");
            }
        } catch (err: any) {
            showToast("Unable to change bKash credentials.");
        } finally {
            setChangingBkashCredentials(false);
        }
    };

    const [changingCustomerUrl, setChangingCustomerUrl] = createSignal(false);

    const updateLink = async () => {
        setChangingCustomerUrl(true);
        try {
            const response = await axios.post("/api/conf.php?k=changelink", {
                newlink: customerUrl()
            }, {
                withCredentials: true
            });

            if (response.data.status) {
                showToast("Successfully changed link.");
                setCusPanelUrl(customerUrl());
            } else {
                showToast("Unable to change link.");
            }
        } catch (err: any) {
            showToast("Unable to change link.");
        } finally {
            setChangingCustomerUrl(false);
        }
    };

    const revokeSessions = async () => {
        setRevokingSessions(true);
        try {
            const response = await axios.post("/api/conf.php?k=revoke", {}, {
                withCredentials: true
            });

            if (response.data.status) {
                showToast("Revoked all sessions. Please log in again.");
                setTimeout(() => window.location.reload(), 1000);
            } else {
                showToast("Unable to revoke sessions.");
            }
        } catch (err: any) {
            showToast("Unable to revoke sessions.");
        } finally {
            setRevokingSessions(false);
        }
    };


    const exportPanel = async () => {
        try {
            const response = await axios.post("/api/conf.php?k=export", {}, {
                withCredentials: true
            });

            if (response.data.status) {
                // Target just the data object (the database tables)
                const dbData = response.data.data;
                const jsonString = JSON.stringify(dbData, null, 2);
                const blob = new Blob([jsonString], { type: "application/json" });

                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = downloadUrl;

                const date = new Date().toISOString().split("T")[0];
                link.download = `panel_backup_${date}.json`;

                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(downloadUrl);

                showToast("Export completed successfully!");
            } else {
                showToast(response.data.error || "Failed to export data.");
            }
        } catch (err: any) {
            showToast("A network error occurred while exporting.");
        }
    };

    const importPanel = async (file: File) => {
        try {
            const reader = new FileReader();

            reader.onload = async (e) => {
                const fileContent = e.target?.result as string;

                try {
                    const parsedData = JSON.parse(fileContent);

                    const response = await axios.post("/api/conf.php?k=import", {
                        data: parsedData
                    }, {
                        withCredentials: true
                    });

                    if (response.data.status) {
                        showToast("Database imported successfully!", 2000);
                        // Reload the page after 1.5 seconds so user can see the new data
                        setTimeout(() => window.location.reload(), 1500);
                    } else {
                        showToast(response.data.error || "Failed to import data.", 2500);
                    }
                } catch (parseErr) {
                    showToast("The selected file is not a valid JSON backup.", 2500);
                }
            };

            reader.readAsText(file);

        } catch (err: any) {
            showToast("An error occurred while reading the file.", 2500);
        }
    };


    return (
        <div class="w-full px-4 md:px-8 py-4">

            <Portal mount={document.getElementById("m-root")!}>
                <Show when={showError()}>
                    <div class="toast toast-bottom toast-end z-100">
                        <div class="alert bg-gray-700 text-white border-0 shadow-lg">
                            <CircleAlert class="h-5 w-5 shrink-0" />
                            <span>{error()}</span>
                        </div>
                    </div>
                </Show>
            </Portal>

            {/* Header Section */}
            <div class="flex items-center justify-between gap-4 mb-4">
                <div>
                    <h1 class="text-xl sm:text-2xl font-bold text-base-content/90">
                        Settings
                    </h1>
                    <p class="text-xs sm:text-sm text-base-content/60">
                        Manage your account preferences and API integrations.
                    </p>
                </div>
            </div>

            {/* Main Grid Layout */}
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

                {/* Left Column (Security & Backup) */}
                <div class="xl:col-span-5 flex flex-col gap-4">

                    {/* Security Card */}
                    <div class="w-full bg-base-100 rounded-2xl shadow-2xs border border-base-content/5 p-5 md:p-6 space-y-6">
                        <div class="flex items-center gap-3">
                            <div class="p-2.5 bg-primary/10 text-primary rounded-lg">
                                <ShieldCheck size={20} />
                            </div>
                            <div>
                                <h2 class="text-lg font-bold">Security</h2>
                                <p class="text-xs text-base-content/60">Update your account credentials</p>
                            </div>
                        </div>

                        <div class="space-y-4">
                            <div class="space-y-1.5">
                                <label class="text-sm font-semibold text-base-content/80">Username</label>
                                <input
                                    value={username()}
                                    onChange={(e) => setUsername(e.target.value)}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setFormErrors(prev => ({ ...prev, username: false }));
                                        }
                                    }}
                                    type="text"
                                    class={getInputClass(formErrors().username)}
                                    placeholder="Enter username"
                                />
                            </div>

                            <div class="space-y-1.5">
                                <label class="text-sm font-semibold text-base-content/80">Password</label>
                                <input
                                    value={password()}
                                    onChange={(e) => setPassword(e.target.value)}
                                    onInput={(e) => {
                                        if (e.currentTarget.value.length > 0) {
                                            setFormErrors(prev => ({ ...prev, password: false }));
                                        }
                                    }}
                                    type="password"
                                    class={getInputClass(formErrors().password)}
                                    placeholder="Enter new password"
                                />
                            </div>
                        </div>

                        <LButton
                            txd="Update Security"
                            onClick={() => {
                                const errors = {
                                    username: username().trim() === "",
                                    password: password().trim() === ""
                                };
                                setFormErrors(errors);

                                if (!errors.username && !errors.password) {
                                    changePassword();
                                }
                            }}
                            loading={changingPassword()}
                            icon={undefined}
                            class="bg-theme-cs"
                        />
                    </div>

                    {/* Hidden File Input */}
                    <input
                        ref={fileInput}
                        type="file"
                        accept=".json,application/json"
                        class="hidden"
                        onChange={(e) => {
                            const file = e.currentTarget.files?.[0];
                            if (!file) return;
                            importPanel(file);
                            e.currentTarget.value = ""; // Reset to allow re-upload
                        }}
                    />

                    {/* Backup & Restore Card */}
                    <div class="w-full bg-base-100 rounded-2xl shadow-2xs border border-base-content/5 p-5 md:p-6 space-y-6">
                        <div class="flex items-center gap-3">
                            <div class="p-2.5 bg-neutral/10 text-neutral-content rounded-lg">
                                <Database size={20} class="text-base-content" />
                            </div>
                            <div>
                                <h2 class="text-lg font-bold">Data Management</h2>
                                <p class="text-xs text-base-content/60">Export or restore your data</p>
                            </div>
                        </div>

                        <div class="space-y-3">
                            {/* Export */}
                            <button
                                class="w-full group flex items-center justify-between rounded-xl border border-base-content/5 active:border-success/50 hover:bg-success/5 hover:shadow-sm transition-all p-3.5"
                                onClick={() => exportPanel()}
                            >
                                <div class="flex items-center gap-3.5">
                                    <div class="size-10 rounded-lg bg-success/10 text-success flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Download size={18} />
                                    </div>
                                    <div class="text-left">
                                        <h3 class="font-semibold text-sm">Export Backup</h3>
                                        <p class="text-[11px] text-base-content/50">Download current settings</p>
                                    </div>
                                </div>
                                <span class="text-xs font-medium text-success bg-success/10 px-2 py-1 rounded-md">JSON</span>
                            </button>

                            {/* Import */}
                            <button
                                class="w-full group flex items-center justify-between rounded-xl border border-base-content/5 hover:border-info/50 active:bg-info/5 hover:shadow-sm transition-all p-3.5"
                                onClick={() => fileInput.click()}
                            >
                                <div class="flex items-center gap-3.5">
                                    <div class="size-10 rounded-lg bg-info/10 text-info flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Upload size={18} />
                                    </div>
                                    <div class="text-left">
                                        <h3 class="font-semibold text-sm">Import Data</h3>
                                        <p class="text-[11px] text-base-content/50">Restore from backup</p>
                                    </div>
                                </div>
                                <span class="text-xs font-medium text-info bg-info/10 px-2 py-1 rounded-md">Upload</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column (bKash API & System Config) */}
                <div class="xl:col-span-7 flex flex-col gap-6">
                    <div class="w-full bg-base-100 rounded-2xl shadow-2xs border border-base-content/5 p-5 md:p-8 space-y-8">

                        <div class="flex items-center gap-3 border-b border-base-content/5 pb-4">
                            <div class="p-2.5 bg-[#e2136e]/10 text-[#e2136e] rounded-lg">
                                <Wallet size={24} />
                            </div>
                            <div>
                                <h2 class="text-xl font-bold">bKash API Integration</h2>
                                <p class="text-sm text-base-content/60">Configure your merchant credentials for processing</p>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div class="space-y-1.5 md:col-span-2 lg:col-span-1">
                                <label class="text-sm font-semibold text-base-content/80">Merchant Username</label>
                                <input
                                    value={bkashUsername()}
                                    onInput={(e) => setBkashUsername(e.currentTarget.value)}
                                    type="text"
                                    class={getInputClass(false)}
                                    placeholder="Enter bKash username"
                                />
                            </div>

                            <div class="space-y-1.5 md:col-span-2 lg:col-span-1">
                                <label class="text-sm font-semibold text-base-content/80">Merchant Password</label>
                                <input
                                    value={bkashPassword()}
                                    onInput={(e) => setBkashPassword(e.currentTarget.value)}
                                    type="text"
                                    class={getInputClass(false)}
                                    placeholder="••••••••••••"
                                />
                            </div>

                            <div class="space-y-1.5 md:col-span-2">
                                <label class="text-sm font-semibold text-base-content/80">App Key</label>
                                <input
                                    value={bkashAppKey()}
                                    onInput={(e) => setBkashAppKey(e.currentTarget.value)}
                                    type="text"
                                    class={getInputClass(false)}
                                    placeholder="Enter application key"
                                />
                            </div>

                            <div class="space-y-1.5 md:col-span-2">
                                <label class="text-sm font-semibold text-base-content/80">App Secret</label>
                                <input
                                    value={bkashAppSecret()}
                                    onInput={(e) => setBkashAppSecret(e.currentTarget.value)}
                                    type="text"
                                    class={getInputClass(false)}
                                    placeholder="Enter application secret"
                                />
                            </div>
                        </div>

                        <div class="pt-2">
                            <LButton
                                txd="Save bKash Credentials"
                                onClick={() => {
                                    changeBkashCredentials();
                                }}
                                loading={changingBkashCredentials()}
                                icon={undefined}
                                class="bg-theme-cs"
                            />
                        </div>
                    </div>

                    {/* Customer URL Card */}
                    <div class="w-full bg-base-100 rounded-2xl shadow-2xs border border-base-content/5 p-5 md:p-8 space-y-6">
                        <div class="flex items-center gap-3 border-b border-base-content/5 pb-4">
                            <div class="p-2.5 bg-info/10 text-info rounded-lg">
                                <Globe size={24} />
                            </div>
                            <div>
                                <h2 class="text-xl font-bold">System Configuration</h2>
                                <p class="text-sm text-base-content/60">Manage general system URLs and endpoints</p>
                            </div>
                        </div>

                        <div class="space-y-1.5">
                            <label class="text-sm font-semibold text-base-content/80">Customer URL</label>
                            <input
                                value={customerUrl()}
                                onInput={(e) => setCustomerUrl(e.currentTarget.value)}
                                type="text"
                                class={getInputClass(false)}
                                placeholder="Enter customer URL (e.g., https://domain.com)"
                            />
                        </div>

                        <div class="pt-2">
                            <LButton
                                txd="Update Customer URL"
                                onClick={() => {
                                    updateLink();
                                }}
                                loading={changingCustomerUrl()}
                                icon={undefined}
                                class="bg-theme-cs"
                            />
                        </div>

                        <div class="border-t border-error/15 pt-6 mt-2 space-y-4 hidden">
                            <div>
                                <h3 class="text-sm font-bold text-error">
                                    Danger Zone
                                </h3>
                                <p class="text-xs text-base-content/60 mt-1">
                                    Sign out every logged in device. Users will need to log in again.
                                </p>
                            </div>
                            <LButton
                                txd="Revoke All Sessions"
                                onClick={() => {
                                    revokeSessions();
                                }}
                                loading={revokingSessions()}
                                icon={<LogOut size={18} />}
                                class="bg-error hover:bg-error/90 text-error-content"
                            />

                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};

export default Settings;