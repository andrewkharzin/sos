<script lang="ts">
  import { Button } from 'flowbite-svelte';
</script>

<div class="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-8 md:p-12 mx-4 md:mx-auto max-w-6xl my-16">
  <div class="text-center text-white">
    <h2 class="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Warehouse?</h2>
    <p class="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
      Join thousands of businesses managing their inventory with StockFlow Pro.
    </p>
    <div class="flex flex-col sm:flex-row gap-4 justify-center">
      <Button color="white" size="xl" class="text-blue-600 font-semibold">
        <svg class="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        Start Free Trial
      </Button>
      <Button color="alternative" size="xl" class="bg-white/20 hover:bg-white/30 text-white">
        Schedule a Demo
        <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </Button>
    </div>
    <p class="text-sm text-blue-200 mt-6">No credit card required • 14-day free trial • Cancel anytime</p>
  </div>
</div>