import { writable } from 'svelte/store';

// Sidebar state management
export const sidebarStore = writable({
    isCollapsed: false,
    isMobileOpen: false,
    isMobile: false
});

// Toggle sidebar collapse state
export function toggleSidebar() {
    sidebarStore.update(store => ({
        ...store,
        isCollapsed: !store.isCollapsed
    }));
}

// Toggle mobile sidebar
export function toggleMobileSidebar() {
    sidebarStore.update(store => ({
        ...store,
        isMobileOpen: !store.isMobileOpen
    }));
}

// Close mobile sidebar
export function closeMobileSidebar() {
    sidebarStore.update(store => ({
        ...store,
        isMobileOpen: false
    }));
}

// Set mobile state
export function setMobileState(isMobile: boolean) {
    sidebarStore.update(store => ({
        ...store,
        isMobile
    }));
}