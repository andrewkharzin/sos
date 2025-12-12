<script lang="ts">
    import { sidebarStore, toggleSidebar, closeMobileSidebar } from '$lib/stores/layout.store';
    import { page } from '$app/state';
    import {
        LayoutDashboard,
        Package,
        ShoppingBag,
        FileText,
        Settings,
        Users,
        HelpCircle,
        BookOpen,
        ChevronLeft,
        ChevronRight,
        BarChart3,
        TrendingUp,
        Layers,
        GitCompare,
        Calculator,
        Calendar,
        AlertTriangle,
        Box,
        Bell,
        ChevronDown,
        ChevronUp,
        Warehouse,
        Grid3x3,
        MapPin,
        Building2
    } from '@lucide/svelte';

    // Current active route for highlighting
    let activeUrl = $state(page.url.pathname);

    // Collapsible menu states
    let stockMenuExpanded = $state(true);
    let warehouseMenuExpanded = $state(false);

    // Store state
    let isCollapsed = $state(false);
    let isMobileOpen = $state(false);
    let isMobile = $state(false);

    // Subscribe to store
    $effect(() => {
        const unsubscribe = sidebarStore.subscribe(store => {
            isCollapsed = store.isCollapsed;
            isMobileOpen = store.isMobileOpen;
            isMobile = store.isMobile;
            activeUrl = page.url.pathname;
        });
        return () => unsubscribe();
    });

    // Main navigation items with collapsible sections
    const navItems = [
        {
            label: 'Dashboard',
            href: '/dashboard',
            icon: LayoutDashboard,
            badge: null
        },
        {
            label: 'Stock Management',
            href: '#',
            icon: Package,
            badge: null,
            children: [
                { label: 'Stock Dashboard', href: '/dashboard/stock', icon: BarChart3 },
                { label: 'Movements', href: '/dashboard/movements', icon: TrendingUp },
                { label: 'Items', href: '/dashboard/items', icon: Box },
                { label: 'Batches', href: '/dashboard/stock/batches', icon: Layers },
                { label: 'Transfers', href: '/dashboard/stock/transfers', icon: GitCompare },
                { label: 'Counts', href: '/dashboard/stock/counts', icon: Calculator },
                { label: 'Expiring Items', href: '/dashboard/stock/expiring', icon: Calendar },
                { label: 'Low Stock', href: '/dashboard/stock/low-stock', icon: AlertTriangle },
                { label: 'Reports', href: '/dashboard/stock/reports', icon: FileText }
            ]
        },
        {
            label: 'Warehouse Management',
            href: '#',
            icon: Warehouse,
            badge: null,
            children: [
                { label: 'Warehouses', href: '/dashboard/warehouses', icon: Building2 },
                { label: 'Storage Zones', href: '/dashboard/zones', icon: Grid3x3 },
                { label: 'Storage Bins', href: '/dashboard/bins', icon: Layers },
                { label: 'Locations', href: '/dashboard/locations', icon: MapPin },
                { label: 'Stock Placements', href: '/dashboard/placements', icon: Package }
            ]
        },
        {
            label: 'Orders',
            href: '/dashboard/orders',
            icon: ShoppingBag,
            badge: 3
        },
        {
            label: 'Customers',
            href: '/dashboard/customers',
            icon: Users,
            badge: null
        },
        {
            label: 'Reports',
            href: '/dashboard/reports',
            icon: FileText,
            badge: null
        }
    ];

    // Secondary navigation items
    const secondaryItems = [
        { label: 'Documentation', href: '/dashboard/docs', icon: BookOpen },
        { label: 'Help Center', href: '/dashboard/help', icon: HelpCircle }
    ];

    // Toggle mobile sidebar
    function toggleMobileSidebar() {
        sidebarStore.update(store => ({
            ...store,
            isMobileOpen: !store.isMobileOpen
        }));
    }

    // Toggle menu sections
    function toggleStockMenu() {
        stockMenuExpanded = !stockMenuExpanded;
    }

    function toggleWarehouseMenu() {
        warehouseMenuExpanded = !warehouseMenuExpanded;
    }

    // Check if nav item is active
    function isItemActive(href: string): boolean {
        if (href === '/dashboard' && activeUrl === '/dashboard') return true;
        return activeUrl.startsWith(href) && href !== '/dashboard';
    }

    // Check if any child is active for parent items
    function isParentActive(children: Array<{href: string}>): boolean {
        return children?.some(child => isItemActive(child.href)) || false;
    }

    // Get menu expansion state for a specific menu
    function getMenuExpanded(menuLabel: string): boolean {
        if (menuLabel === 'Stock Management') return stockMenuExpanded;
        if (menuLabel === 'Warehouse Management') return warehouseMenuExpanded;
        return false;
    }

    // Toggle specific menu
    function toggleMenu(menuLabel: string) {
        if (menuLabel === 'Stock Management') toggleStockMenu();
        if (menuLabel === 'Warehouse Management') toggleWarehouseMenu();
    }
</script>

<!-- Mobile Overlay -->
{#if isMobile && isMobileOpen}
    <div
        class="fixed inset-0 bg-gray-900 bg-opacity-50 z-40 lg:hidden"
        on:click={closeMobileSidebar}
    />
{/if}

<!-- Sidebar Container -->
<aside
    class="fixed top-0 left-0 z-40 h-screen transition-transform bg-white border-r border-gray-200
           {isMobile ? (isMobileOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'}
           {isCollapsed ? 'w-16' : 'w-64'}"
    aria-label="Sidebar"
>
    <!-- Sidebar Header -->
    <div class="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {#if !isCollapsed}
            <div class="flex items-center space-x-2">
                <div class="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Package class="w-5 h-5 text-white" />
                </div>
                <span class="text-xl font-bold text-gray-900">
                    Stock<span class="text-blue-600">Flow</span>
                </span>
            </div>
        {:else}
            <div class="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center mx-auto">
                <Package class="w-5 h-5 text-white" />
            </div>
        {/if}

        <!-- Collapse Toggle Button (Desktop) -->
        {#if !isMobile}
            <button
                on:click={toggleSidebar}
                class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
                {#if isCollapsed}
                    <ChevronRight class="w-5 h-5 text-gray-600" />
                {:else}
                    <ChevronLeft class="w-5 h-5 text-gray-600" />
                {/if}
            </button>
        {/if}
    </div>

    <!-- Scrollable Content Area -->
    <div class="h-[calc(100vh-8rem)] overflow-y-auto py-4">
        <!-- Main Navigation -->
        <div class="px-3 space-y-1">
            {#each navItems as item}
                {#if item.children}
                    <!-- Parent Item with Children -->
                    <div class="space-y-1">
                        <button
                            on:click={() => toggleMenu(item.label)}
                            class={`w-full flex items-center p-2 rounded-lg cursor-pointer
                                   ${isParentActive(item.children)
                                       ? 'bg-blue-50 text-blue-600'
                                       : 'text-gray-700 hover:bg-gray-100'}`}
                        >
                            <svelte:component
                                this={item.icon}
                                class={`w-5 h-5 ${isParentActive(item.children) ? 'text-blue-600' : 'text-gray-500'}`}
                            />
                            {#if !isCollapsed}
                                <span class="ml-3 flex-1 whitespace-nowrap text-left">{item.label}</span>
                                {#if getMenuExpanded(item.label)}
                                    <ChevronUp class="w-4 h-4 text-gray-400" />
                                {:else}
                                    <ChevronDown class="w-4 h-4 text-gray-400" />
                                {/if}
                            {/if}
                        </button>

                        <!-- Children Items (only show when not collapsed and menu is expanded) -->
                        {#if !isCollapsed && getMenuExpanded(item.label)}
                            <div class="ml-8 space-y-1 border-l border-gray-200 pl-2">
                                {#each item.children as child}
                                    <a
                                        href={child.href}
                                        class={`flex items-center p-2 rounded-lg transition-colors
                                               ${isItemActive(child.href)
                                                   ? 'bg-blue-50 text-blue-600 border-l-2 border-blue-500 -ml-0.5'
                                                   : 'text-gray-700 hover:bg-gray-100'}`}
                                    >
                                        <svelte:component
                                            this={child.icon}
                                            class={`w-4 h-4 ${isItemActive(child.href) ? 'text-blue-600' : 'text-gray-500'}`}
                                        />
                                        <span class="ml-3 text-sm">{child.label}</span>
                                    </a>
                                {/each}
                            </div>
                        {/if}
                    </div>
                {:else}
                    <!-- Single Item -->
                    <a
                        href={item.href}
                        class={`flex items-center p-2 rounded-lg transition-colors
                               ${isItemActive(item.href)
                                   ? 'bg-blue-50 text-blue-600'
                                   : 'text-gray-700 hover:bg-gray-100'}`}
                    >
                        <div class="relative">
                            <svelte:component
                                this={item.icon}
                                class={`w-5 h-5 ${isItemActive(item.href) ? 'text-blue-600' : 'text-gray-500'}`}
                            />
                            {#if item.badge && !isCollapsed}
                                <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                    {item.badge}
                                </span>
                            {/if}
                        </div>

                        {#if !isCollapsed}
                            <span class="ml-3 flex-1 whitespace-nowrap">{item.label}</span>
                            {#if item.badge}
                                <span class="bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded">
                                    {item.badge}
                                </span>
                            {/if}
                        {/if}
                    </a>
                {/if}
            {/each}
        </div>

        <!-- Divider -->
        <div class="px-3 my-4">
            <div class="border-t border-gray-200"></div>
        </div>

        <!-- Secondary Navigation -->
        <div class="px-3 space-y-1">
            {#each secondaryItems as item}
                <a
                    href={item.href}
                    class="flex items-center p-2 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors group"
                >
                    <svelte:component this={item.icon} class="w-5 h-5 text-gray-500" />
                    {#if !isCollapsed}
                        <span class="ml-3 flex-1 whitespace-nowrap text-sm">{item.label}</span>
                    {/if}
                </a>
            {/each}
        </div>

        <!-- Divider -->
        <div class="px-3 my-4">
            <div class="border-t border-gray-200"></div>
        </div>

        <!-- Quick Actions (Only when expanded) -->
        {#if !isCollapsed}
            <div class="px-3">
                <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Quick Actions</h3>
                <div class="space-y-1">
                    <a
                        href="/dashboard/stock/movements/new"
                        class="flex items-center p-2 text-sm text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                        <TrendingUp class="w-4 h-4 mr-2" />
                        New Movement
                    </a>
                    <a
                        href="/dashboard/stock/counts/new"
                        class="flex items-center p-2 text-sm text-green-600 rounded-lg hover:bg-green-50 transition-colors"
                    >
                        <Calculator class="w-4 h-4 mr-2" />
                        Start Count
                    </a>
                    <a
                        href="/dashboard/warehouses/new"
                        class="flex items-center p-2 text-sm text-orange-600 rounded-lg hover:bg-orange-50 transition-colors"
                    >
                        <Warehouse class="w-4 h-4 mr-2" />
                        Add Warehouse
                    </a>
                    <a
                        href="/dashboard/stock/items/new"
                        class="flex items-center p-2 text-sm text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                    >
                        <Box class="w-4 h-4 mr-2" />
                        Add Item
                    </a>
                </div>
            </div>
        {/if}
    </div>

    <!-- Sidebar Footer -->
    <div class="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-white p-4">
        <div class="flex items-center {isCollapsed ? 'justify-center' : 'justify-between'}">
            {#if !isCollapsed}
                <div class="flex items-center space-x-3">
                    <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span class="text-blue-700 font-medium">AJ</span>
                    </div>
                    <div>
                        <p class="text-sm font-medium text-gray-900">Alex Johnson</p>
                        <p class="text-xs text-gray-500">Inventory Manager</p>
                    </div>
                </div>
                <div class="flex items-center space-x-1">
                    <button
                        class="p-2 hover:bg-gray-100 rounded-lg"
                        title="Notifications"
                    >
                        <Bell class="w-5 h-5 text-gray-500" />
                    </button>
                    <a
                        href="/dashboard/settings"
                        class="p-2 hover:bg-gray-100 rounded-lg"
                        title="Settings"
                    >
                        <Settings class="w-5 h-5 text-gray-500" />
                    </a>
                </div>
            {:else}
                <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span class="text-blue-700 font-medium">AJ</span>
                </div>
            {/if}
        </div>
    </div>
</aside>

<!-- Sidebar Toggle Button for Mobile -->
<button
    on:click={toggleMobileSidebar}
    class="fixed bottom-4 left-4 z-50 lg:hidden p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
    title={isMobileOpen ? 'Close sidebar' : 'Open sidebar'}
>
    {#if isMobileOpen}
        <ChevronLeft class="w-6 h-6" />
    {:else}
        <ChevronRight class="w-6 h-6" />
    {/if}
</button>

<style>
    /* Smooth transitions */
    aside {
        transition: transform 0.3s ease, width 0.3s ease;
    }

    /* Custom scrollbar for sidebar */
    .overflow-y-auto {
        scrollbar-width: thin;
        scrollbar-color: #d1d5db transparent;
    }

    .overflow-y-auto::-webkit-scrollbar {
        width: 6px;
    }

    .overflow-y-auto::-webkit-scrollbar-track {
        background: transparent;
    }

    .overflow-y-auto::-webkit-scrollbar-thumb {
        background-color: #d1d5db;
        border-radius: 3px;
    }

    .overflow-y-auto::-webkit-scrollbar-thumb:hover {
        background-color: #9ca3af;
    }

    /* Hover effects for navigation */
    .hover\:bg-gray-100:hover {
        transition: background-color 0.15s ease-in-out;
    }

    /* Active link styles */
    .bg-blue-50 {
        transition: background-color 0.2s ease;
    }

    /* Expand/collapse animation for submenu */
    .ml-8 {
        transition: all 0.3s ease;
    }

    /* Quick action colors */
    .bg-orange-50 {
        background-color: #ffedd5;
    }
    .text-orange-600 {
        color: #ea580c;
    }
</style>