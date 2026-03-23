<template>
    <Transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-1"
        leave-active-class="transition-all duration-150 ease-in"
        leave-to-class="opacity-0 -translate-y-1"
    >
        <span v-if="$slots.default" class="font-sans-bold mt-1 block text-sm text-brutalist-red">
            <slot />
        </span>
    </Transition>
</template>
