import { createEffect, onCleanup, onMount } from "solid-js";

interface FadeBoxProps {
    text: string;
}

const FadeBox = (props: FadeBoxProps) => {
    let fadeRef!: HTMLDivElement;
    let containerRef!: HTMLDivElement;
    let scrollRef!: HTMLDivElement;

    let touchAttached = false;

    const start = () => fadeRef.classList.add("opacity-0");
    const end = () => fadeRef.classList.remove("opacity-0");

    const attachTouch = () => {
        if (touchAttached) return;

        containerRef.addEventListener("touchstart", start, { passive: true });
        containerRef.addEventListener("touchend", end, { passive: true });
        containerRef.addEventListener("touchcancel", end, { passive: true });

        touchAttached = true;
    };

    const detachTouch = () => {
        if (!touchAttached) return;

        containerRef.removeEventListener("touchstart", start);
        containerRef.removeEventListener("touchend", end);
        containerRef.removeEventListener("touchcancel", end);

        touchAttached = false;
    };

    const check = () => {
        if (scrollRef.scrollWidth > scrollRef.clientWidth) {
            fadeRef.classList.remove("opacity-0");
            attachTouch();
        } else {
            fadeRef.classList.add("opacity-0");
            detachTouch();
        }
    };

    onMount(() => {
        const onWheel = (e: WheelEvent) => {
            if (e.deltaY === 0) return;

            e.preventDefault();
            scrollRef.scrollLeft += e.deltaY;
        };

        scrollRef.addEventListener("wheel", onWheel, { passive: false });

        check();

        const observer = new ResizeObserver(check);
        observer.observe(scrollRef);

        onCleanup(() => {
            observer.disconnect();

            detachTouch();

            scrollRef.removeEventListener("wheel", onWheel);
        });
    });

    createEffect(() => {
        props.text;

        queueMicrotask(check);
    });

    return (
        <div
            ref={containerRef}
            class="relative flex max-w-full h-6 group"
        >
            <div
                ref={scrollRef}
                class="overflow-x-auto scrollbar-hide"
            >
                <span class="text-[15px] whitespace-nowrap">
                    {props.text}
                </span>
            </div>

            <div
                ref={fadeRef}
                class="pointer-events-none absolute top-0 right-0 h-full w-3 bg-linear-to-l from-base-100 to-transparent transition-opacity group-hover:opacity-0"
            />
        </div>
    );
};

export default FadeBox;