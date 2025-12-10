<script lang="ts">
  import {
    Card,
    Button,
    Badge,
    Table,
    TableHead,
    TableBody,
    TableHeadCell,
    TableRow,
    TableCell,
    Alert,
    Spinner
  } from 'flowbite-svelte';
  import type { Item } from '$lib/types/items';
  import { goto } from '$app/navigation';

  export let item: Item | null = null;
  export let loading = false;
  export let error: string | null = null;

  function formatCurrency(amount: number | null | undefined): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0
    }).format(amount);
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getStatusColor(status: string): string {
    const statusMap: Record<string, string> = {
      'draft': 'gray',
      'published': 'blue',
      'available': 'green',
      'reserved': 'yellow',
      'sold': 'red'
    };
    return statusMap[status] || 'gray';
  }

  function getConditionText(condition: string): string {
    const conditions: Record<string, string> = {
      'new': 'New',
      'like_new': 'Like New',
      'used_good': 'Used - Good',
      'used_fair': 'Used - Fair',
      'refurbished': 'Refurbished'
    };
    return conditions[condition] || condition;
  }
</script>

<div class="max-w-6xl mx-auto">
  <!-- Header -->
  <div class="flex justify-between items-center mb-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Item Details</h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        Complete information about this inventory item
      </p>
    </div>
    <div class="flex space-x-2">
      <Button color="alternative" on:click={() => goto('/dashboard/items')}>
        Back to List
      </Button>
      {#if item}
        <Button color="blue" on:click={() => goto(`/dashboard/items/${item.id}/edit`)}>
          Edit Item
        </Button>
      {/if}
    </div>
  </div>

  <!-- Loading & Error States -->
  {#if loading}
    <div class="text-center py-12">
      <Spinner size="xl" class="mx-auto" />
      <p class="mt-4 text-gray-500 dark:text-gray-400">Loading item details...</p>
    </div>
  {:else if error}
    <Alert color="red" class="mb-6">
      <span slot="icon">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.197 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </span>
      <span class="font-medium">Error!</span> {error}
    </Alert>
  {:else if item}
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column - Basic Info -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Item Card -->
        <Card>
          <div class="flex items-start space-x-6">
            <!-- Image -->
            <div class="flex-shrink-0">
              {#if item.images && item.images.length > 0}
                <img
                  src={item.images[0]}
                  alt={item.title}
                  class="h-48 w-48 object-cover rounded-lg"
                />
              {:else}
                <div class="h-48 w-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                  <svg class="h-24 w-24 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              {/if}
            </div>

            <!-- Details -->
            <div class="flex-1">
              <div class="flex justify-between items-start">
                <div>
                  <h2 class="text-xl font-bold text-gray-900 dark:text-white">{item.title}</h2>
                  <div class="mt-1 flex items-center space-x-4">
                    <Badge color={getStatusColor(item.status)} size="lg">
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Badge>
                    <span class="text-sm text-gray-500 dark:text-gray-400">
                      {getConditionText(item.condition)}
                    </span>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(item.price)}
                  </div>
                  {#if item.discount_price && item.discount_price < (item.price || 0)}
                    <div class="text-sm text-gray-500 dark:text-gray-400 line-through">
                      {formatCurrency(item.discount_price)}
                    </div>
                  {/if}
                </div>
              </div>

              <!-- Description -->
              {#if item.description}
                <div class="mt-4">
                  <h3 class="text-sm font-medium text-gray-900 dark:text-white mb-2">Description</h3>
                  <p class="text-gray-600 dark:text-gray-300 whitespace-pre-line">{item.description}</p>
                </div>
              {/if}

              <!-- Brand & Model -->
              <div class="mt-4 grid grid-cols-2 gap-4">
                {#if item.brand}
                  <div>
                    <span class="text-sm text-gray-500 dark:text-gray-400">Brand</span>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{item.brand}</p>
                  </div>
                {/if}
                {#if item.model}
                  <div>
                    <span class="text-sm text-gray-500 dark:text-gray-400">Model</span>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{item.model}</p>
                  </div>
                {/if}
                {#if item.serial_number}
                  <div>
                    <span class="text-sm text-gray-500 dark:text-gray-400">Serial Number</span>
                    <p class="text-sm font-medium text-gray-900 dark:text-white font-mono">{item.serial_number}</p>
                  </div>
                {/if}
                {#if item.inventory_number}
                  <div>
                    <span class="text-sm text-gray-500 dark:text-gray-400">Inventory #</span>
                    <p class="text-sm font-medium text-gray-900 dark:text-white font-mono">{item.inventory_number}</p>
                  </div>
                {/if}
              </div>
            </div>
          </div>
        </Card>

        <!-- Stock & Pricing Details -->
        <Card>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Stock & Pricing</h3>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell class="font-medium">Current Stock</TableCell>
                <TableCell>{item.quantity} units</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Available Stock</TableCell>
                <TableCell>{item.available_quantity} units</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Reserved Stock</TableCell>
                <TableCell>{item.reserved_quantity} units</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Cost Price</TableCell>
                <TableCell>{formatCurrency(item.cost_price)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Selling Price</TableCell>
                <TableCell>{formatCurrency(item.price)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Discount</TableCell>
                <TableCell>{item.discount_percent}%</TableCell>
              </TableRow>
              <TableRow>
                <TableCell class="font-medium">Total Value</TableCell>
                <TableCell>{formatCurrency((item.price || 0) * item.quantity)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Card>
      </div>

      <!-- Right Column - Metadata & Actions -->
      <div class="space-y-6">
        <!-- Status Card -->
        <Card>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Status & Settings</h3>
          <div class="space-y-4">
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Visibility</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white capitalize">{item.visibility}</p>
            </div>
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Price Negotiation</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {item.is_negotiable ? 'Allowed' : 'Not Allowed'}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Offers</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {item.allow_offers ? 'Accepted' : 'Not Accepted'}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Verified</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {item.is_verified ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </Card>

        <!-- Dates Card -->
        <Card>
          <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Dates</h3>
          <div class="space-y-3">
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Created</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {formatDate(item.created_at)}
              </p>
            </div>
            <div>
              <span class="text-sm text-gray-500 dark:text-gray-400">Updated</span>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {formatDate(item.updated_at)}
              </p>
            </div>
            {#if item.for_sale_at}
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">For Sale Since</span>
                <p class="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(item.for_sale_at)}
                </p>
              </div>
            {/if}
            {#if item.sold_at}
              <div>
                <span class="text-sm text-gray-500 dark:text-gray-400">Sold On</span>
                <p class="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(item.sold_at)}
                </p>
              </div>
            {/if}
          </div>
        </Card>

        <!-- Tags Card -->
        {#if item.tags.length > 0}
          <Card>
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Tags</h3>
            <div class="flex flex-wrap gap-2">
              {#each item.tags as tag}
                <Badge color="blue" size="sm">
                  {tag}
                </Badge>
              {/each}
            </div>
          </Card>
        {/if}
      </div>
    </div>
  {/if}
</div>