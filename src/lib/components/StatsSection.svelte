<script lang="ts">
  import { Card } from 'flowbite-svelte';

  export let warehouseStats: {
    total_items: number;
    available_items: number;
    locations_count: number;
    categories_count: number;
    total_value: number;
    low_stock_items: number;
  };

  function formatNumber(num: number): string {
    return new Intl.NumberFormat().format(num);
  }

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  }
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
  <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">{formatNumber(warehouseStats.total_items)}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Total Items</div>
      <div class="mt-2 text-xs text-green-600 dark:text-green-400">↑ 12.5% from last month</div>
    </Card>

    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">{formatNumber(warehouseStats.available_items)}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Available Stock</div>
      <div class="mt-2 text-xs text-green-600 dark:text-green-400">68.7% availability</div>
    </Card>

    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">{warehouseStats.locations_count}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Warehouse Locations</div>
      <div class="mt-2 text-xs text-gray-500 dark:text-gray-400">Across 3 cities</div>
    </Card>

    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-2">{warehouseStats.categories_count}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Product Categories</div>
      <div class="mt-2 text-xs text-gray-500 dark:text-gray-400">24 active</div>
    </Card>

    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{formatCurrency(warehouseStats.total_value)}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Total Inventory Value</div>
      <div class="mt-2 text-xs text-green-600 dark:text-green-400">↑ 8.2% growth</div>
    </Card>

    <Card class="bg-white dark:bg-gray-900 shadow-xl p-6 text-center hover:shadow-2xl transition-shadow">
      <div class="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">{warehouseStats.low_stock_items}</div>
      <div class="text-sm text-gray-500 dark:text-gray-400">Low Stock Items</div>
      <div class="mt-2 text-xs text-yellow-600 dark:text-yellow-400">Needs attention</div>
    </Card>
  </div>
</div>