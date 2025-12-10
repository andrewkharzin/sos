<script lang="ts">
  import { Button } from 'flowbite-svelte';
</script>

<div class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-5xl md:text-6xl font-bold mb-6 leading-tight">
        Ultimate Warehouse
        <span class="block text-blue-200">Management Platform</span>
      </h1>
      <p class="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
        Streamline your inventory, automate workflows, and gain real-time insights with our professional warehouse management system.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <Button color="white" size="xl" class="text-blue-600 hover:bg-blue-50">
          <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 10v4a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Watch Demo
        </Button>
        <Button color="alternative" size="xl" class="bg-white/20 hover:bg-white/30 backdrop-blur-sm">
          Start Free Trial
          <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Button>
      </div>
    </div>
  </div>
</div>