<script lang="ts">
  import { Button, Badge, Card } from 'flowbite-svelte';

  export let inventoryItems: Array<{
    id: string;
    inventory_number: string;
    title: string;
    category: string;
    location: string;
    quantity: number;
    available_quantity: number;
    price: number;
    discount_price: number;
    status: 'available' | 'reserved' | 'sold';
    condition: string;
    brand: string;
    model: string;
    images: string[];
  }>;

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(amount);
  }

  function getStatusColor(status: string): string {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'reserved': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'sold': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  }
</script>

<div class="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 mb-8">
  <div class="flex justify-between items-center mb-6">
    <div>
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white">Inventory Overview</h2>
      <p class="text-gray-500 dark:text-gray-400">Manage your warehouse items efficiently</p>
    </div>
    <div class="flex space-x-3">
      <Button color="alternative" size="small">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        Filter
      </Button>
      <Button color="blue" size="small">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        Add Item
      </Button>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {#each inventoryItems as item}
      <Card class="hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700">
        <div class="relative">
          <img src={item.images[0]} alt={item.title} class="w-full h-48 object-cover rounded-lg mb-4" />
          <Badge color={item.status === 'available' ? 'green' : item.status === 'reserved' ? 'yellow' : 'red'} class="absolute top-2 right-2">
            {item.status}
          </Badge>
        </div>

        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2 truncate">{item.title}</h3>

        <div class="space-y-2 mb-4">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500 dark:text-gray-400">Inventory #:</span>
            <span class="font-mono text-gray-900 dark:text-white">{item.inventory_number.substring(0, 15)}...</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500 dark:text-gray-400">Location:</span>
            <span class="text-gray-900 dark:text-white">{item.location.split(',')[0]}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500 dark:text-gray-400">Stock:</span>
            <span class="font-medium text-gray-900 dark:text-white">
              {item.available_quantity} / {item.quantity}
            </span>
          </div>
        </div>

        <div class="pt-4 border-t border-gray-100 dark:border-gray-700">
          <div class="flex justify-between items-center">
            <div>
              <div class="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(item.discount_price)}
              </div>
              {#if item.discount_price < item.price}
                <div class="text-sm text-gray-500 dark:text-gray-400 line-through">
                  {formatCurrency(item.price)}
                </div>
              {/if}
            </div>
            <div class="flex space-x-2">
              <Button color="alternative" size="small">View</Button>
              <Button color="blue" size="small">Edit</Button>
            </div>
          </div>
        </div>
      </Card>
    {/each}
  </div>

  <div class="mt-6 text-center">
    <Button color="alternative" outline class="w-full md:w-auto">
      View All Inventory Items
      <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </Button>
  </div>
</div>