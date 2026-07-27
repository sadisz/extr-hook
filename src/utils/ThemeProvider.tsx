import { createSignal, onMount, Show, type ParentComponent } from "solid-js";

const ThemeProvider: ParentComponent = (props) => {
  const [themeLoaded, setThemeLoaded] = createSignal(false);

  onMount(() => {
    const saved = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    setThemeLoaded(true);
  });

  return (

    <Show when={themeLoaded()} fallback={null}>
      {props.children}
    </Show>
  );
};

export default ThemeProvider;