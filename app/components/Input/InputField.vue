<script setup lang="ts">
    import { INPUT_KEY } from '../../utils/input-context';
    import { cn } from '@/lib/utils';

    const props = defineProps<{
        placeholder?: string;
        type?: string;
        modelValue?: string;
        class?: string;
    }>();

    const emit = defineEmits<{
        'update:modelValue': [value: string];
    }>();

    const { setFocused } = inject(INPUT_KEY)!;
</script>

<template>
    <input
        :type="type ?? 'text'"
        :placeholder="placeholder"
        :value="modelValue"
        :class="
            cn(
                'w-full flex-1 bg-transparent p-2 font-sans text-base font-medium text-foreground outline-none',
                'placeholder:text-muted-foreground',
                props.class,
            )
        "
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        @focus="setFocused(true)"
        @blur="setFocused(false)"
    />
</template>
