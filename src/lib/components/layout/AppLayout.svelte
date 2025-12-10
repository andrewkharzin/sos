<script lang="ts">
    import { sidebarStore, setMobileState } from '$lib/stores/layout.store';
    import AppSidebar from './AppSidebar.svelte';
    import AppHeader from './AppHeader.svelte';
    import AppFooter from './AppFooter.svelte';

    let { children } = $props();

    let isCollapsed = $state(false);

    // Handle responsive behavior
    $effect(() => {
        const unsubscribe = sidebarStore.subscribe(store => {
            isCollapsed = store.isCollapsed;
        });

        // Check mobile state on mount and resize
        const checkMobile = () => {
            setMobileState(window.innerWidth < 1024);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => {
            unsubscribe();
            window.removeEventListener('resize', checkMobile);
        };
    });
</script>

<div class="min-h-screen bg-gray-50 flex flex-col">
    <!-- Sidebar -->
    <AppSidebar />

    <!-- Main Content Area -->
    <div class={`flex-1 flex flex-col transition-all duration-300
                 ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <!-- Header -->
        <AppHeader />

        <!-- Page Content -->
        <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div class="max-w-7xl mx-auto">
                {@render children()}
            </div>
        </main>

        <!-- Footer -->
        <AppFooter />
    </div>
</div>

<style>
    /* Smooth transitions for main content */
    main, .flex-1 {
        transition: margin-left 0.3s ease;
    }

    /* Ensure proper scrolling */
    .overflow-y-auto {
        -webkit-overflow-scrolling: touch;
    }
</style>