import { createSignal, createEffect, onCleanup, type JSX } from 'solid-js';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: JSX.Element;
}

const ModalContainer = (props: ModalProps) => {

  const [show, setShow] = createSignal(props.isOpen);

  createEffect(() => {
        if (show()) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        onCleanup(() => {
            document.body.style.overflow = "";
        });
    });

  createEffect(() => {
    let t: number;
    if (props.isOpen) {
      setShow(true);
    } else {
      t = window.setTimeout(() => setShow(false), 250);
    }
    onCleanup(() => clearTimeout(t));
  });

  return (

    <div class="fixed inset-0 z-60 p-4 flex items-center justify-center bg-black/50 transition-opacity duration-250 ease-in-out"
      classList={{
        "opacity-100 visible": props.isOpen,
        "opacity-0": !props.isOpen,
        "invisible": !props.isOpen && !show()
      }}
    >
      <div
        class="w-full max-w-md rounded-xl bg-theme-cs shadow-xl transition-all duration-250 ease-in-out"
        classList={{
          "opacity-100 scale-100 visible": props.isOpen,
          "opacity-0 scale-95": !props.isOpen,
          "invisible": !props.isOpen && !show()
        }}
        onClick={(e) => e.stopPropagation()}
      >

        {props.children}
      </div>
    </div>
  );
};

export default ModalContainer;