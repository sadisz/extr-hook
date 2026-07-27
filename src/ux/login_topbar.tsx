import ThemeSwitcher from "../components/ThemeSwitcher";

const login_topbar = () => {
    return (
        <div class="mb-16 navbar h-16 top-0 flex px-4 2xl:px-34 z-20">
            <div class="flex flex-1 items-center gap-2">
                <div class="w-9 h-9 bg-linear-to-r from-lime-200 to-lime-300 rounded-md flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5039 2.00098L3.50391 12.001L6.58724 15.0843L19.6673 2.00098H13.5039ZM13.4985 11.1989L8.12328 16.6199L13.4956 21.9998H19.6842L14.2975 16.5999L19.6856 11.1998L13.4985 11.1989Z"></path></svg>
                </div>
                <a class="btn btn-ghost text-xl p-1">HOOK</a>
            </div>
            <div class="flex-none pr-1">
                <ThemeSwitcher />
            </div>
        </div>
    );
};

export default login_topbar;

