import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../features/cart/use-cart';
import {
  BagIcon,
  ChevronLeftIcon,
  OrdersIcon,
  SearchIcon,
  StoreIcon,
  UserIcon,
} from '../ui/Icons';

export interface PrimaryActionConfig {
  label: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}

export interface PageShellConfig {
  title: string;
  showBack?: boolean;
  backTo?: string;
  headerRight?: ReactNode;
  primaryAction?: PrimaryActionConfig | null;
}

interface AppShellContextValue {
  setShellConfig: (config: PageShellConfig) => void;
  scrollMainToTop: () => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function usePageShell(config: PageShellConfig) {
  const ctx = useContext(AppShellContext);
  const { title, showBack, backTo, headerRight, primaryAction } = config;
  const actionLabel = primaryAction?.label;
  const actionDisabled = primaryAction?.disabled;
  const actionLoading = primaryAction?.loading;
  const actionOnClick = primaryAction?.onClick;

  useEffect(() => {
    if (!ctx) return;
    ctx.setShellConfig({
      title,
      showBack,
      backTo,
      headerRight,
      primaryAction: actionLabel
        ? {
            label: actionLabel,
            disabled: actionDisabled,
            loading: actionLoading,
            onClick: actionOnClick ?? (() => {}),
          }
        : null,
    });
  }, [ctx, title, showBack, backTo, headerRight, actionLabel, actionDisabled, actionLoading, actionOnClick]);
}

export function AppLayout() {
  const [shellConfig, setShellConfig] = useState<PageShellConfig>({
    title: 'Store',
    showBack: false,
    primaryAction: null,
  });
  const mainRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { itemCount } = useCart();

  const scrollMainToTop = useCallback(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    scrollMainToTop();
  }, [pathname, scrollMainToTop]);

  const contextValue = useMemo<AppShellContextValue>(
    () => ({ setShellConfig, scrollMainToTop }),
    [scrollMainToTop],
  );

  const handleBack = () => {
    if (shellConfig.backTo) {
      navigate(shellConfig.backTo);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <AppShellContext.Provider value={contextValue}>
      <div className="app-layout">
        <header className="app-header">
          <div className="header-left">
            {shellConfig.showBack ? (
              <button
                type="button"
                className="icon-btn"
                aria-label="Go back"
                onClick={handleBack}
              >
                <ChevronLeftIcon width={20} height={20} />
              </button>
            ) : (
              <Link to="/" className="brand-mark">
                Storefront
              </Link>
            )}
          </div>

          <h1 className="header-title">{shellConfig.showBack ? shellConfig.title : ''}</h1>

          <div className="header-right">
            {shellConfig.headerRight ?? (
              <Link to="/cart" className="icon-btn bag-link" aria-label={`Bag with ${itemCount} items`}>
                <BagIcon width={20} height={20} />
                {itemCount > 0 && <span className="bag-count">{itemCount}</span>}
              </Link>
            )}
          </div>
        </header>

        <main ref={mainRef} className="main-content">
          <Outlet />
        </main>

        {shellConfig.primaryAction ? (
          <div className="bottom-action">
            <button
              type="button"
              className="btn btn-primary btn-full btn-cta"
              disabled={shellConfig.primaryAction.disabled || shellConfig.primaryAction.loading}
              onClick={shellConfig.primaryAction.onClick}
            >
              {shellConfig.primaryAction.loading ? 'Please wait…' : shellConfig.primaryAction.label}
            </button>
          </div>
        ) : (
          <nav className="bottom-nav" aria-label="Primary navigation">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <StoreIcon width={20} height={20} />
              <span>Store</span>
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <SearchIcon width={20} height={20} />
              <span>Search</span>
            </NavLink>
            <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <BagIcon width={20} height={20} />
              <span>Bag{itemCount > 0 ? ` (${itemCount})` : ''}</span>
            </NavLink>
            <NavLink to="/orders" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <OrdersIcon width={20} height={20} />
              <span>Orders</span>
            </NavLink>
            <NavLink to="/account" className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <UserIcon width={20} height={20} />
              <span>Profile</span>
            </NavLink>
          </nav>
        )}
      </div>
    </AppShellContext.Provider>
  );
}
