import { Navigate } from "@solidjs/router";
const root = document.getElementById('root')!;
const state = root.dataset.state || "0";
const auth = root.dataset.auth || "false";

const ProtectedSignin = (props: { children?: any; }) => {
    if (auth === "true") {
        return <Navigate href="/dashboard" />;
    }

    if (state === "0" && auth === "false") {
        return props.children;
    }
    
    if (state === "1" || state === "2") return <Navigate href="/initialize" />;
    if (state === "3") return <Navigate href="/noconn" />;
    
    return <Navigate href="/not-found" />;
};

export default ProtectedSignin;