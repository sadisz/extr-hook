import { type JSX } from "solid-js";
import { useHook } from "./context/HookProvider.tsx";
const Hook = (props: { children?: JSX.Element }) => {

    const { dockPadding } = useHook();


    return (
        <>

            <div id="main-content" class="relative z-20 pt-17 md:pb-0 2xl:ml-100 2xl:mr-32 md:ml-68 md:mr-0 bg-theme-cs md:bg-transparent"
                classList={{ "pb-17": dockPadding() }}>
                {props.children}
            </div>

            <div class="hidden fixed md:flex rounded-t-xl bg-theme-cs z-10 top-17 bottom-0 2xl:left-100 2xl:right-32 left-68 right-0" />

        </>
    );
};

export default Hook;