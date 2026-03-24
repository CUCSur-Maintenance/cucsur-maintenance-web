<script setup lang="ts">
    const handleClick = () => {
        alert('Button clicked!');
    };

    const email = ref('');
    const password = ref('');
    const showPassword = ref(false);
    const errors = reactive({ email: '' });
</script>

<template>
    <DotBackground class="min-h-screen w-full p-4 flex flex-col gap-4">
        <h1>Components</h1>

        <!-- Example of using the Button component with an icon and click handler -->
        <Button uppercase icon="ion:heart" v-on:click="handleClick" class="w-fit">Vamos</Button>
        <Button uppercase icon="ion:close" v-on:click="handleClick" class="w-fit" variant="destructive">Cancelar</Button>
        <Button uppercase icon="ion:arrow-back" class="w-fit aspect-square p-3"><span class="sr-only">Volver</span></Button>

        <!-- Example of using the Input component with error handling -->
        <Input :has-error="!!errors.email" class="max-w-80">
            <InputLabel>Email*</InputLabel>
            <InputContainer>
                <InputIcon icon="mdi:email-outline" />
                <InputField v-model="email" placeholder="your.email@domain.com" />
            </InputContainer>
            <InputError>{{ errors.email }}</InputError>
        </Input>
        <!-- Example of password input with show/hide toggle -->
        <Input class="max-w-80">
            <InputLabel>Contraseña*</InputLabel>
            <InputContainer>
                <InputIcon icon="ion:lock-closed-outline" />
                <InputField v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="••••••••" />
                <InputTogglePassword v-model="showPassword" />
            </InputContainer>
        </Input>

        <!-- Example of using the Logo component -->
        <Logo />

        <!-- Ejemplos de ThemedView -->
        <ThemedView class="max-w-80" background-color="bg-primary">
            <p class="text-body-bold">Tarjeta básica</p>
            <p class="text-label text-muted-foreground">Sombra offset 1 (por defecto)</p>
        </ThemedView>

        <ThemedView :shadow-offset="2" with-double-shadow class="max-w-80">
            <p class="text-body-bold">Doble sombra</p>
            <p class="text-label text-muted-foreground">shadowOffset 2 + withDoubleShadow</p>
        </ThemedView>

        <ThemedView :shadow-offset="3" shadow-color="#ff6b6b" border-color="#ff6b6b" background-color="#fff0f0" class="max-w-80">
            <p class="text-body-bold">Colores personalizados</p>
            <p class="text-label text-muted-foreground">shadowColor, borderColor y backgroundColor en rojo</p>
        </ThemedView>

        <ThemedView :shadow-offset="0" class="max-w-80">
            <p class="text-body-bold">Sin sombra</p>
            <p class="text-label text-muted-foreground">shadowOffset 0</p>
        </ThemedView>

        <ThemedView :on-press="handleClick" class="max-w-80">
            <p class="text-body-bold">Presionable</p>
            <p class="text-label text-muted-foreground">Animación brutalista al hacer click</p>
        </ThemedView>
    </DotBackground>
</template>
