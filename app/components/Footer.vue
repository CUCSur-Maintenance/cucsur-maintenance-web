<template>
	<footer class="footer">
		<div class="footer__content">
			<div class="footer__branding">
				<div class="flex gap-1">
					<img
						src="~/assets/images/logo.png"
						class="footer__logo"
						alt="CUCSur"
						width="44px"
						height="44px"
					/>
					<div class="size-11 rounded-xl bg-zinc-100 p-1">
						<img
							src="~/assets/images/udg-logo.webp"
							class="size-full object-contain"
							alt="Universidad de Guadalajara"
						/>
					</div>
				</div>
				<div>
					<p class="text-h3">Centro Universitario de la Costa Sur</p>
					<p class="text-label font-semibold text-muted-foreground">
						Sistema de Reportes de Fallas de Mantenimiento
					</p>
				</div>
			</div>
			<p class="text-label text-muted-foreground">
				&copy; {{ new Date().getFullYear() }} UDG. Todos los derechos reservados.
			</p>
		</div>
		<div class="h-44">
			<span class="footer__decorative-text">Reportes</span>
		</div>
	</footer>
</template>

<style scoped>
	@reference "@/assets/css/main.css";

	.footer {
		@apply relative overflow-hidden bg-white px-4 py-8 dark:bg-zinc-950;
	}
	.footer__content {
		@apply flex flex-wrap justify-between gap-6;
	}
	.footer__branding {
		@apply flex flex-wrap items-center gap-4;
	}
	.footer__logo {
		@apply aspect-square rounded-xl;
	}
	.footer__decorative-text {
		@apply absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/3 font-display text-[300px] leading-none font-bold text-muted-foreground select-none;
	}
</style>
