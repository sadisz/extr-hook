import login_topbar from "../ux/login_topbar";
import { createSignal, onCleanup, Show } from 'solid-js';
import { CircleAlert, Eye, EyeOff, } from 'lucide-solid';
import axios from "axios";
import { useNavigate } from "@solidjs/router";


type ErrorStateUSER = {
    username: boolean;
    password: boolean;
};


type ErrorStateX = {
    state: boolean;
    msg: string;
};

const signin = () => {

    const navigate = useNavigate();
    const [loading_user_setup, setLoading_user_setup] = createSignal(false);
    const [userSetupResponseError, setUserSetupResponseError] = createSignal<ErrorStateX>({ state: false, msg: '' });

    const [username, setUsername] = createSignal('');
    const [password, setPassword] = createSignal('');
    const [showPassword, setShowPassword] = createSignal(false);

    const [rememberMe, setRememberMe] = createSignal(false);

    const root = document.getElementById('root')!;

    const [userInputCHECK, setUserInputCHECK] = createSignal<ErrorStateUSER>({
        username: false,
        password: false
    });

    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            userHook(e);
        }
    };


    const userHook = async (e: Event) => {
        e.preventDefault();

        const ve: Partial<ErrorStateUSER> = {};
        if (!username().trim()) {
            ve.username = true;
        }
        if (!password().trim()) {
            ve.password = true;
        }


        if (Object.keys(ve).length > 0) {
            setUserInputCHECK(prev => ({ ...prev, ...ve }));
            return;
        }

        setLoading_user_setup(true);
        setUserSetupResponseError({ state: false, msg: '' });

        const controller = new AbortController();
        onCleanup(() => controller.abort());

        try {
            const resp = await axios.post(
                '/api/signin.php',
                {
                    user: username(),
                    pass: password(),
                    rem: rememberMe()
                },
                {
                    signal: controller.signal
                }
            );
            const data = resp.data;
            if (data.status) {
                root.dataset.auth = "true";
                navigate("/", { replace: true });
            } else {
                await new Promise(resolve => setTimeout(resolve, 1000));
                setUserSetupResponseError({ state: true, msg: data.error || 'An error occurred.' });
                setLoading_user_setup(false);
            }


        } catch (error) {

            await new Promise(resolve => setTimeout(resolve, 1000));
            if (axios.isCancel(error)) {
                // console.log('Request canceled by user.');
                return; // Exit early; no delay needed for canceled requests
            }
            if (axios.isCancel(error)) {
                //console.log('Request canceled by user.');
            } else if (axios.isAxiosError(error)) {

                if (error.response) {
                    const status = error.response.status;

                    switch (status) {
                        case 401:
                            setUserSetupResponseError({ state: true, msg: 'Unauthorized. Invalid database credentials.' });
                            break;
                        case 403:
                            setUserSetupResponseError({ state: true, msg: 'Forbidden.' });
                            break;
                        case 500:
                            setUserSetupResponseError({ state: true, msg: 'Internal Server Error.' });
                            break;
                        default:
                            setUserSetupResponseError({ state: true, msg: 'An error occurred.' });
                            break;
                    }

                    setLoading_user_setup(false);
                } else {
                    setUserSetupResponseError({ state: true, msg: 'An error occurred.' });
                    setLoading_user_setup(false);
                }
            } else {
                setUserSetupResponseError({ state: true, msg: 'An error occurred.' });
                setLoading_user_setup(false);
            }

        }

    };


    return (
        <div class="relative min-h-screen bg-base-100 overflow-hidden flex flex-col">

            {login_topbar()}

            <div class="absolute top-0 left-0 w-96 h-96 lg:w-[40vw] lg:h-[40vw] bg-linear-to-br from-lime-300 to-transparent opacity-30 lg:opacity-30 blur-3xl lg:blur-[100px] pointer-events-none -translate-x-10 -translate-y-10"></div>
            <div class="hidden lg:block absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-linear-to-tl from-lime-300 to-transparent opacity-30 blur-[100px] pointer-events-none translate-x-10 translate-y-10"></div>

            <div class="relative z-10 flex-1 flex items-center justify-center px-4 pb-32">
                <Show when={true}>
                    <div class="card px-0.5 bg-base-100 border border-base-content/5 w-full max-w-md rounded-2xl backdrop-blur-md" onKeyDown={handleKeyDown}>
                        <div class="relative p-5 space-y-6">
                            <div class="text-start">
                                <h2 class="font-p-sans tracking-wide mt-2 text-xl font-satoshi-medium font-semibold antialiased">
                                    Sign In
                                </h2>
                            </div>

                            <div class="mt-8 space-y-4">


                                <Show when={userSetupResponseError().state}>
                                    <div class="flex items-center gap-3 p-4 mb-4 text-sm bg-lime-50 text-lime-800 border border-lime-100 rounded-lg">

                                        <CircleAlert class="w-5 h-5 shrink-0" />
                                        <span class="">{userSetupResponseError().msg}</span>
                                    </div>
                                </Show>

                                <div class="space-y-2 mb-5">
                                    <div>
                                        <span class="text-sm font-satoshi-medium font-medium">Username</span>
                                        <input
                                            type="text"
                                            class={`bg-base-200 relative block w-full px-3 py-2.5 mt-1 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${userInputCHECK().username && username() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                            placeholder="Enter Username"
                                            value={username()}
                                            onInput={(e) => {
                                                setUsername(e.currentTarget.value);
                                                if (e.currentTarget.value.length > 0) {
                                                    setUserInputCHECK(prev => ({ ...prev, username: false }));
                                                }
                                            }}
                                            disabled={loading_user_setup()}
                                        />
                                    </div>

                                    <div>
                                        <span class="text-sm font-satoshi-medium font-medium">Password</span>
                                        <div class="relative mt-1">
                                            <input
                                                type={showPassword() ? 'text' : 'password'}
                                                class={`bg-base-200 relative block w-full pl-3 pr-10 py-2.5 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300 focus:z-1 sm:text-sm ${userInputCHECK().password && password() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                                placeholder="Enter Password"
                                                value={password()}
                                                onInput={(e) => {
                                                    setPassword(e.currentTarget.value);
                                                    if (e.currentTarget.value.length > 0) {
                                                        setUserInputCHECK(prev => ({ ...prev, password: false }));
                                                    }
                                                }}
                                                disabled={loading_user_setup()}
                                            />


                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword())}
                                                class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 z-2 focus:outline-none"
                                                aria-label={showPassword() ? "Hide password" : "Show password"}

                                            >
                                                <Show
                                                    when={showPassword()}
                                                    fallback={<Eye class="w-4 h-4" />}
                                                >
                                                    <EyeOff class="w-4 h-4" />
                                                </Show>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* CUSTOM ANIMATED REMEMBER ME (CIRCULAR & NO BORDER) */}
                                <div class="flex items-center justify-between mb-5">
                                    <label class="group flex items-center cursor-pointer select-none" >
                                        <div class="relative flex items-center justify-center">
                                            {/* Hidden input peer */}
                                            <input
                                                name="remember-me"
                                                type="checkbox"
                                                class="peer sr-only"
                                                checked={rememberMe()}
                                                onChange={(e) => setRememberMe(e.currentTarget.checked)}
                                                disabled={loading_user_setup()}
                                            />

                                            <div class="w-5 h-5 rounded-full bg-base-300 peer-checked:bg-lime-300 peer-focus-visible:ring-2 peer-focus-visible:ring-lime-300 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-base-100 transition-all duration-300 ease-out group-active:scale-90"></div>

                                            <svg
                                                class="absolute w-3 h-3 pointer-events-none opacity-0 scale-50 peer-checked:opacity-100 peer-checked:scale-100 transition-all duration-300 ease-out"
                                                style={{ color: '#0f172a' }}
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="4"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            >
                                                <polyline points="20 6 9 17 4 12"></polyline>
                                            </svg>
                                        </div>
                                        <span class="ml-2.5 text-sm font-satoshi-medium font-medium text-base-content/80 group-hover:text-base-content transition-colors">
                                            Remember me
                                        </span>
                                    </label>
                                </div>

                                <div>
                                    <button
                                        type="submit"
                                        onClick={(e) => userHook(e)}
                                        disabled={loading_user_setup()}
                                        class="flex flex-row h-10 md:h-10 w-full items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-99 active:shadow-none"
                                    >
                                        <Show
                                            when={loading_user_setup()}
                                            fallback={'Sign In'}
                                        >
                                            <span class="loading loading-spinner"></span>
                                        </Show>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Show>

            </div>
        </div>
    );
};

export default signin;