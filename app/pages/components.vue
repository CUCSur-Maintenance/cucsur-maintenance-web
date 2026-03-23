<script setup lang="ts">
    const handleClick = () => {
        alert('Button clicked!');
    };

    const email = ref('');
    const errors = reactive({ email: '' });
</script>

<template>
    <DotBackground class="min-h-screen w-full p-4 flex flex-col gap-4">
        <h1>Components</h1>
        <p>Button:</p>

        <Button uppercase icon="ion:heart" v-on:click="handleClick" class="w-fit">Let's go</Button>

        <Input :has-error="!!errors.email" class="max-w-80">
            <InputLabel>Email*</InputLabel>
            <InputContainer>
                <InputIcon icon="mdi:email-outline" />
                <InputField v-model="email" placeholder="your.email@domain.com" />
            </InputContainer>
            <InputError>{{ errors.email }}</InputError>
        </Input>
    </DotBackground>
</template>
