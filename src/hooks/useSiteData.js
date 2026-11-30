import { useAsync } from './useAsync';
import { siteApi } from '../api/siteApi';

export function useSiteData() {
    const menu = useAsync(siteApi.menu, { initialData: [] });
    const activeYear = useAsync(siteApi.activeYear, { initialData: null });
    return { menuItems: menu.data || [], activeYear: activeYear.data, loading: menu.loading || activeYear.loading, error: menu.error || activeYear.error };
}
