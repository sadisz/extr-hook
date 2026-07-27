import { createSignal, onCleanup, Show } from "solid-js";
import login_topbar from "../ux/login_topbar";
import { CircleAlert, Database, Eye, EyeOff, UserRound } from "lucide-solid";
import axios from "axios";
//import { useNavigate } from "@solidjs/router";

type ErrorStateDB = {
    DB_HOST: boolean;
    DB_NAME: boolean;
    DB_USER: boolean;
    DB_PASS: boolean;
};

type ErrorStateUSER = {
    username: boolean;
    password: boolean;
};


type ErrorStateX = {
    state: boolean;
    msg: string;
};


const Xsetup = (props: { state: string }) => {


    //GLOBAL VARS

    const [state, setState] = createSignal(props.state);
    setState(props.state);

    const root = document.getElementById('root')!;


    //const navigate = useNavigate();


    // Database Setup State

    const [loading_db_setup, setLoading_db_setup] = createSignal(false);
    const [dbResponseError, setDbResponseError] = createSignal<ErrorStateX>({ state: false, msg: '' });

    const [dbHost, setDbHost] = createSignal('');
    const [dbName, setDbName] = createSignal('');
    const [dbUser, setDbUser] = createSignal('');
    const [dbPass, setDbPass] = createSignal('');

    const [dbInputCHECK, setDbInputCHECK] = createSignal<ErrorStateDB>({
        DB_HOST: false,
        DB_NAME: false,
        DB_USER: false,
        DB_PASS: false
    });


    const dbHook = async (e: Event) => {
        e.preventDefault();

        const ve: Partial<ErrorStateDB> = {};
        if (!dbHost().trim()) {
            ve.DB_HOST = true;
        }
        if (!dbName().trim()) {
            ve.DB_NAME = true;
        }
        if (!dbUser().trim()) {
            ve.DB_USER = true;
        }
        if (!dbPass().trim()) {
            ve.DB_PASS = true;
        }


        if (Object.keys(ve).length > 0) {
            setDbInputCHECK(prev => ({ ...prev, ...ve }));
            return;
        }

        setLoading_db_setup(true);
        setDbResponseError({ state: false, msg: '' });


        const controller = new AbortController();
        onCleanup(() => controller.abort());

        try {
            const resp = await axios.post(
                '/api/initialize.php?k=dinit',
                {
                    db_host: dbHost(),
                    db_port: dbHost().includes(':') ? parseInt(dbHost().split(':')[1]) : 3306,
                    db_name: dbName(),
                    db_user: dbUser(),
                    db_pass: dbPass()
                },
                {
                    signal: controller.signal
                }
            );
            const data = resp.data;
            if (data.status) {
                root.dataset.state = "2";
                setState("2");
            } else {
                await new Promise(resolve => setTimeout(resolve, 1000));
                setDbResponseError({ state: true, msg: data.error || 'An error occurred.' });
            }
            setLoading_db_setup(false);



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
                            setDbResponseError({ state: true, msg: 'Unauthorized. Invalid database credentials.' });
                            break;
                        case 403:
                            setDbResponseError({ state: true, msg: 'Forbidden.' });
                            break;
                        case 500:
                            setDbResponseError({ state: true, msg: 'Internal Server Error.' });
                            break;
                        default:
                            setDbResponseError({ state: true, msg: 'An error occurred.' });
                            break;
                    }

                    setLoading_db_setup(false);
                } else {
                    setDbResponseError({ state: true, msg: 'An error occurred.' });
                    setLoading_db_setup(false);
                }
            } else {
                setDbResponseError({ state: true, msg: 'An error occurred.' });
                setLoading_db_setup(false);
            }

        }

    };




    // User Setup state

    const [loading_user_setup, setLoading_user_setup] = createSignal(false);
    const [userSetupResponseError, setUserSetupResponseError] = createSignal<ErrorStateX>({ state: false, msg: '' });



    const [username, setUsername] = createSignal('');
    const [password, setPassword] = createSignal('');
    const [showPassword, setShowPassword] = createSignal(false);

    const [userInputCHECK, setUserInputCHECK] = createSignal<ErrorStateUSER>({
        username: false,
        password: false
    });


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
                '/api/initialize.php?k=userinit',
                {
                    user: username(),
                    pass: password()
                },
                {
                    signal: controller.signal
                }
            );
            const data = resp.data;
            if (data.status) {
                window.location.href = '/signin';
                //navigate("/signin", { replace: true });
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

    const handleKeyDownUser = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            userHook(e);
        }
    };
    const handleKeyDownDB = (e: KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            dbHook(e);
        }
    }


    return (
        <div class="relative bg-base-100 min-h-screen flex flex-col overflow-hidden">

            {login_topbar()}

            <div class="absolute top-0 left-0 w-96 h-96 lg:w-[40vw] lg:h-[40vw] bg-linear-to-br from-lime-300 to-transparent opacity-30 lg:opacity-30 blur-3xl lg:blur-[100px] pointer-events-none -translate-x-10 -translate-y-10"></div>
            <div class="hidden lg:block absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-linear-to-tl from-lime-300 to-transparent opacity-30 blur-[100px] pointer-events-none translate-x-10 translate-y-10"></div>

            <div class="relative z-10 flex-1 flex items-center justify-center px-4 pb-32">

                <div class="card px-0.5 bg-base-100 border border-base-content/5 w-full max-w-md rounded-2xl backdrop-blur-md">
                    <div class="relative p-5 space-y-6">

                        <div class="text-start">
                            <div class="flex justify-between items-center gap-3 mb-2 w-full ">
                                <h2 class="font-p-sans tracking-wide mt-2 text-xl font-semibold antialiased">
                                    Initialize Panel
                                </h2>

                                {state() === "1" ? (
                                    <div class="bg-indicator flex h-7 w-7 p-1.5 items-center justify-center rounded-full">
                                        <Database class="h-6 w-6 text-lime-300" />
                                    </div>
                                ) : state() === "2" ? (
                                    <div class="bg-indicator flex h-7 w-7 p-1.5 items-center justify-center rounded-full">
                                        <UserRound class="h-6 w-6 text-lime-300" />
                                    </div>
                                ) : null}


                            </div>


                            <div class="flex items-center gap-3 mt-6 w-full">
                                {/* Step 1 */}
                                <div class="flex items-center gap-2">
                                    <div class={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${state() === "1" || state() === "2" ? 'bg-lime-300 text-black' : 'bg-base-content/10 text-base-content/40'}`}>
                                        1
                                    </div>
                                    <span class={`text-sm transition-colors ${state() === "1" ? 'text-base-content' : 'text-base-content/50'}`}>DATABASE</span>
                                </div>

                                {/* Divider Line */}
                                <div class="flex-1 h-px bg-base-content/10"></div>

                                {/* Step 2 */}
                                <div class="flex items-center gap-2">
                                    <div class={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-colors ${state() === "2" ? 'bg-lime-300 text-black' : 'bg-base-content/10 text-base-content/40'}`}>
                                        2
                                    </div>
                                    <span class={`text-sm transition-colors ${state() === "2" ? 'text-base-content' : 'text-base-content/50'}`}>USER</span>
                                </div>
                            </div>


                        </div>

                        {/* Database Setup */}
                        <Show when={state() === "1"}>
                            <div class="mt-6 space-y-4" onKeyDown={handleKeyDownDB}>

                                <Show when={dbResponseError().state}>
                                    <div class="flex items-center gap-3 p-4 mb-4 text-sm bg-lime-50 text-lime-800 border border-lime-100 rounded-lg">

                                        <CircleAlert class="w-5 h-5 shrink-0" />
                                        <span class="">{dbResponseError().msg}</span>
                                    </div>
                                </Show>

                                <div class="space-y-2 mb-5">
                                    <div>
                                        <span class="text-sm font-medium">DB Host</span>
                                        <input
                                            type="text"
                                            class={`bg-base-200 relative block w-full px-3 py-2.5 mt-1 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${dbInputCHECK().DB_HOST && dbHost() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                            placeholder="127.0.0.1:3306"
                                            value={dbHost()}
                                            onInput={(e) => {
                                                setDbHost(e.currentTarget.value);
                                                if (e.currentTarget.value.length > 0) {
                                                    setDbInputCHECK(prev => ({ ...prev, DB_HOST: false }));
                                                }
                                            }}
                                            disabled={loading_db_setup()}
                                        />
                                    </div>
                                    <div>
                                        <span class="text-sm font-medium">DB Name</span>
                                        <input
                                            type="text"
                                            class={`bg-base-200 relative block w-full px-3 py-2.5 mt-1 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${dbInputCHECK().DB_NAME && dbName() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                            placeholder="db_hook_uniflix"
                                            value={dbName()}
                                            onInput={(e) => {
                                                setDbName(e.currentTarget.value);
                                                if (e.currentTarget.value.length > 0) {
                                                    setDbInputCHECK(prev => ({ ...prev, DB_NAME: false }));
                                                }
                                            }}
                                            disabled={loading_db_setup()}
                                        />
                                    </div>

                                    <div>
                                        <span class="text-sm font-medium">DB User</span>
                                        <input
                                            type="text"
                                            class={`bg-base-200 relative block w-full px-3 py-2.5 mt-1 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${dbInputCHECK().DB_USER && dbUser() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                            placeholder="user_hook_uniflix"
                                            value={dbUser()}
                                            onInput={(e) => {
                                                setDbUser(e.currentTarget.value);
                                                if (e.currentTarget.value.length > 0) {
                                                    setDbInputCHECK(prev => ({ ...prev, DB_USER: false }));
                                                }
                                            }}
                                            disabled={loading_db_setup()}
                                        />
                                    </div>

                                    <div>
                                        <span class="text-sm font-medium">DB Password</span>
                                        <input
                                            type="text"
                                            class={`bg-base-200 relative block w-full px-3 py-2.5 mt-1 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${dbInputCHECK().DB_PASS && dbPass() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
                                            placeholder="pwd_hook_xxxx"
                                            value={dbPass()}
                                            onInput={(e) => {
                                                setDbPass(e.currentTarget.value);
                                                if (e.currentTarget.value.length > 0) {
                                                    setDbInputCHECK(prev => ({ ...prev, DB_PASS: false }));
                                                }
                                            }}
                                            disabled={loading_db_setup()}
                                        />
                                    </div>

                                </div>

                                <div>
                                    <button
                                        type="submit"
                                        disabled={loading_db_setup()}
                                        onClick={(e) => dbHook(e)}
                                        class="flex flex-row h-10 md:h-10 w-full items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-99 active:shadow-none"
                                    >
                                        <Show
                                            when={loading_db_setup()}
                                            fallback={'Continue'}
                                        >
                                            <span class="loading loading-spinner"></span>
                                        </Show>
                                    </button>
                                </div>
                            </div>
                        </Show>

                        {/* User Setup */}
                        <Show when={state() === "2"}>
                            <div class="mt-6 space-y-4" onKeyDown={handleKeyDownUser}>

                                <Show when={userSetupResponseError().state}>
                                    <div class="flex items-center gap-3 p-4 mb-4 text-sm bg-lime-50 text-lime-800 border border-lime-100 rounded-lg">

                                        <CircleAlert class="w-5 h-5 shrink-0" />
                                        <span class="">{userSetupResponseError().msg}</span>
                                    </div>
                                </Show>

                                <div class="space-y-2 mb-5">
                                    <div>
                                        <span class="text-sm font-medium">SET Username *</span>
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
                                        <span class="text-sm font-medium">SET Password *</span>
                                        <div class="relative mt-1">
                                            <input
                                                type={showPassword() ? 'text' : 'password'}
                                                class={`bg-base-200 relative block w-full pl-3 pr-10 py-2.5 text-sm rounded-2xl appearance-none focus:outline-none focus:ring-1 focus:ring-base-300  focus:z-1 sm:text-sm ${userInputCHECK().password && password() === '' ? 'bg-red-300/10' : 'bg-base-200'}`}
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

                                <div>
                                    <button
                                        type="submit"
                                        disabled={loading_user_setup()}
                                        onClick={(e) => userHook(e)}
                                        class="flex flex-row h-10 md:h-10 w-full items-center justify-center text-sm bg-linear-to-r from-lime-200 to-lime-300 text-gray-800 rounded-full px-4 md:px-5 gap-1.5 shrink-0 border border-base-content/5 font-medium transition-all duration-150 active:scale-99 active:shadow-none"
                                    >
                                        <Show
                                            when={loading_user_setup()}
                                            fallback={'Finish Setup'}
                                        >
                                            <span class="loading loading-spinner"></span>
                                        </Show>
                                    </button>
                                </div>
                            </div>
                        </Show>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Xsetup;