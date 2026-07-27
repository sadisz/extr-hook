/* @refresh reload */
import './main.css'
import { render } from 'solid-js/web'
import { Router, Route, Navigate } from '@solidjs/router';
import ThemeProvider from './utils/ThemeProvider.tsx';
import signin from './pages/signin.tsx';
import Xsetup from './pages/xsetup.tsx';
import NotFound from './pages/notfound.tsx';
import ProtectedRoute from './utils/ProtectedRoute.tsx';
import ProtectedSignin from './utils/ProtectedSignin.tsx';
import ProtectedInitialize from './utils/ProtectedInitialize.tsx';
import Hook from './hook.tsx';
import expense_categories from './pages/expense/categories.tsx';
import { HookProvider } from './context/HookProvider.tsx';
import Transactions from './pages/expense/transactions.tsx';
import ExpenseOverview from './pages/expense/overview.tsx';
import Customer from './pages/customer/customer.tsx';
import Products from './pages/product/products.tsx';
import Z from './pages/z/z.tsx';
import Orders from './pages/orders/orders.tsx';
import Settings from './pages/settings.tsx';

const root = document.getElementById('root')!;
const state = root.dataset.state || "0";


render(
    () => (
        <ThemeProvider>
            <Router>

                <Route component={ProtectedSignin}>
                    <Route path="/signin" component={signin} />
                </Route>
                <Route component={ProtectedInitialize}>
                    <Route path="/initialize" component={() => <Xsetup state={state} />} />
                </Route>

                <Route
                    component={(props) => (
                        <ProtectedRoute>
                            <HookProvider>
                                {props.children}
                            </HookProvider>
                        </ProtectedRoute>
                    )}>

                    <Route path="/" component={Hook}>
                        <Route path="/" component={() => <Navigate href="/p" />} />
                        <Route path="/c/" component={Customer} />
                        <Route path="/e" component={() => <Navigate href="/e/transactions" />} />
                        <Route path="/e/overview" component={ExpenseOverview} />
                        <Route path="/e/transactions" component={Transactions} />
                        <Route path="/e/categories" component={expense_categories} />
                        <Route path="/p/" component={Products} />
                        <Route path="/p/:xid" component={Z} />
                        <Route path="/orders" component={Orders} />
                        <Route path="/settings" component={Settings} />

                    </Route>
                </Route>
                <Route path="*all" component={NotFound} />
            </Router>
        </ThemeProvider>
    ),
    root
);
