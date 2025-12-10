<script lang="ts">
  import { Card } from 'flowbite-svelte';

  const features = [
    {
      title: 'Real-time Tracking',
      description: 'Monitor inventory movements across all locations in real-time with live updates.',
      icon: '📡',
      color: 'blue'
    },
    {
      title: 'Smart Analytics',
      description: 'AI-powered insights for demand forecasting and inventory optimization.',
      icon: '📊',
      color: 'purple'
    },
    {
      title: 'Barcode Scanning',
      description: 'Quick item lookup and inventory counts with mobile barcode scanner support.',
      icon: '📱',
      color: 'green'
    },
    {
      title: 'Automated Reports',
      description: 'Generate compliance reports, stock levels, and financial summaries automatically.',
      icon: '📄',
      color: 'yellow'
    },
    {
      title: 'Multi-Warehouse',
      description: 'Manage multiple locations with inter-warehouse transfers and consolidated views.',
      icon: '🏢',
      color: 'indigo'
    },
    {
      title: 'Integration Ready',
      description: 'Connect with ERP, e-commerce, and shipping platforms via API.',
      icon: '🔗',
      color: 'pink'
    }
  ];
</script>

<div class="mt-8">
  <div class="text-center mb-12">
    <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-4">Powerful Features</h2>
    <p class="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
      Everything you need to manage your warehouse efficiently
    </p>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
    {#each features as feature}
      <Card class="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div class={`text-4xl mb-4`}>{feature.icon}</div>
        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
        <p class="text-gray-600 dark:text-gray-300">{feature.description}</p>
        <div class="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
          <a href="#" class="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm flex items-center">
            Learn more
            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </Card>
    {/each}
  </div>
</div>