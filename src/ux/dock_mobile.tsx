import type { ParentComponent } from "solid-js";

const Dock_Mobile: ParentComponent = (props) => {
    return (
        <div
            id="dock_mobile"
            class="fixed navbar border-t border-base-content/3 bg-base-100/80 backdrop-blur-md h-16 bottom-0 left-0 right-0 px-2 z-40 md:hidden"
        >
            {props.children}
        </div>
    );
};

export default Dock_Mobile;