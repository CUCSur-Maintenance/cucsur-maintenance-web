<script setup lang="ts">
  const password = ref('');
	const showPassword = ref(false);
</script>

<template>
	<DotBackground class="container" color="bg-background-secondary">
		<div class="login shadow-low">
			<div class="login__image">
				<img src="~assets/images/cucsur.webp" alt="Centro Universitario de la Costa Sur" />
			</div>
			<div class="login__content">
				<Logo />
				<h1 class="text-3xl">CUCSur</h1>
				<h2 class="text-muted-foreground">Reportes de Mantenimiento</h2>
				<form action="" class="login__form">
					<div class="flex flex-col flex-1 justify-center">
            <Input>
              <InputLabel>Correo Electrónico*</InputLabel>
              <InputContainer>
                <InputIcon icon="ion:mail-outline" />
                <InputField type="text" placeholder="Ingrese su correo electrónico" />
              </InputContainer>
            </Input>
            <Input>
              <InputLabel>Contraseña*</InputLabel>
              <InputContainer>
                <InputIcon icon="ion:lock-closed-outline" />
                <InputField
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                />
                <InputTogglePassword v-model="showPassword" />
              </InputContainer>
            </Input>
          </div>
					<Button class="self-end">¡ACCEDER!</Button>
				</form>
			</div>
		</div>
	</DotBackground>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.container {
		@apply flex min-h-screen w-full items-center justify-center;
	}
	.login {
		@apply grid h-132 w-1/2 grid-cols-2 gap-6 rounded-2xl bg-background p-6;
		animation: login-enter 1s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	@keyframes login-enter {
		from {
			opacity: 0.5;
			transform: translateY(32px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.login__image {
		@apply overflow-hidden rounded-xl;

		img {
			@apply h-full w-full object-cover;
		}
	}
  .login__content {
    @apply flex flex-col gap-3;
  }
	.login__form {
		@apply flex flex-col gap-4 h-full;
	}
</style>
