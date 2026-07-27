import { Navigate } from "@solidjs/router";

const ProtectedRoute = (props: { children?: any; }) => {
    const root = document.getElementById('root')!;
    const auth = root.dataset.auth || "false";
    const isAuthenticated = auth === "true";
    return isAuthenticated ? props.children : <Navigate href="/signin" />;
};

export default ProtectedRoute;