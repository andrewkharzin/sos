<script lang="ts">
    import { toggleSidebar, toggleMobileSidebar } from '$lib/stores/layout.store';
    import { PenSolid, BellSolid, SearchSolid } from 'flowbite-svelte-icons';

    let currentTime = new Date().toLocaleTimeString();

    // Update time every second
    $effect(() => {
        const interval = setInterval(() => {
            currentTime = new Date().toLocaleTimeString();
        }, 1000);

        return () => clearInterval(interval);
    });

    // Quick actions
    const quickActions = [
        { label: 'Add Item', icon: 'plus', variant: 'primary' },
        { label: 'Generate Report', icon: 'document', variant: 'secondary' },
        { label: 'Export Data', icon: 'download', variant: 'outline' }
    ];
</script>

<header class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
    <div class="px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
            <!-- Left Section: Sidebar Toggle & Breadcrumb -->
            <div class="flex items-center">
                <!-- Mobile Menu Button -->
                <button
                    on:click={toggleMobileSidebar}
                    class="p-2 rounded-lg hover:bg-gray-100 lg:hidden"
                    aria-label="Open sidebar"
                >
                    <PenSolid class="w-5 h-5 text-gray-600" />
                </button>

                <!-- Desktop Collapse Toggle -->
                <button
                    on:click={toggleSidebar}
                    class="hidden lg:flex p-2 rounded-lg hover:bg-gray-100 ml-2"
                    aria-label="Toggle sidebar"
                >
                    <PenSolid class="w-5 h-5 text-gray-600" />
                </button>

                <!-- Breadcrumb / Title -->
                <div class="ml-4">
                    <h1 class="text-lg font-semibold text-gray-900">Warehouse Dashboard</h1>
                    <p class="text-sm text-gray-500 hidden sm:block">
                        Real-time inventory management and analytics
                    </p>
                </div>
            </div>

            <!-- Center Section: Search -->
            <div class="flex-1 max-w-xl mx-4 hidden md:block">
                <div class="relative">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchSolid class="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="search"
                        class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Search inventory, orders, reports..."
                    />
                </div>
            </div>

            <!-- Right Section: Actions & User -->
            <div class="flex items-center space-x-4">
                <!-- Time Display -->
                <div class="hidden sm:flex items-center text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
                    <svg class="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {currentTime}
                </div>

                <!-- Notifications -->
                <button class="relative p-2 rounded-lg hover:bg-gray-100">
                    <BellSolid class="w-5 h-5 text-gray-600" />
                    <span class="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
                </button>

                <!-- Quick Action Buttons -->
                <div class="hidden lg:flex items-center space-x-2">
                    <button class="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        <svg class="-ml-0.5 mr-1.5 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Add Item
                    </button>
                </div>

                <!-- User Profile -->
                <div class="relative">
                    <button class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100">
                        <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <span class="text-blue-600 font-medium">AK</span>
                        </div>
                        <div class="hidden lg:block text-left">
                            <p class="text-sm font-medium text-gray-900">Alex Johnson</p>
                            <p class="text-xs text-gray-500">Admin</p>
                        </div>
                    </button>
                </div>
            </div>
        </div>

        <!-- Mobile Search Bar -->
        <div class="pb-3 md:hidden">
            <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchSolid class="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="search"
                    class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Search..."
                />
            </div>
        </div>
    </div>
</header>

<style>
    /* Sticky header with backdrop blur */
    header {
        backdrop-filter: blur(8px);
        background-color: rgba(255, 255, 255, 0.95);
    }
</style>