<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#0e1012">
        <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
        <title>Login Admin — Personal Museum</title>
        @fonts
        @vite(['resources/css/app.css'])
    </head>
    <body class="min-h-screen bg-[#0e1012] text-white">
        <main class="mx-auto grid min-h-screen w-full max-w-lg content-center px-5 py-12">
            <a href="/" class="mb-8 text-xs uppercase tracking-[0.2em] text-white/45 hover:text-gold">← Kembali ke portfolio</a>
            <section class="border border-white/10 bg-[#131619] p-7 sm:p-10">
                <p class="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold">Admin Console</p>
                <h1 class="mt-3 font-display text-4xl">Masuk ke dashboard</h1>
                <p class="mt-3 text-sm leading-6 text-white/45">Masukkan password admin untuk melanjutkan.</p>
                <form method="POST" action="{{ route('admin.login.store') }}" class="mt-8 grid gap-5">
                    @csrf
                    <label for="admin_password" class="grid gap-2 text-xs text-white/55">Password</label>
                    <div class="relative">
                        <input id="admin_password" name="password" type="password" autocomplete="current-password" required class="min-h-11 w-full border border-white/10 bg-[#0d0f11] px-3.5 pr-12 text-sm text-white outline-none focus:border-gold/70">
                        <button type="button" id="toggle_admin_password" aria-label="Tampilkan password" aria-pressed="false" class="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center text-white/40 transition hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
                            <svg id="admin_password_eye_open" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="hidden size-[17px]"><path d="M2.1 12s3.6-7 9.9-7 9.9 7 9.9 7-3.6 7-9.9 7-9.9-7-9.9-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                            <svg id="admin_password_eye_closed" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-[17px]"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.3 0 9.9 7 9.9 7a16 16 0 0 1-3.1 3.9M6.2 6.2C3.6 8 2.1 12 2.1 12s3.6 7 9.9 7c1 0 1.9-.2 2.7-.5"/></svg>
                        </button>
                    </div>
                    @error('password')<p role="alert" class="text-sm text-red-300">{{ $message }}</p>@enderror
                    <button type="submit" class="mt-2 min-h-11 bg-gold px-5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Masuk</button>
                </form>
            </section>
        </main>
        <script>
            const adminPasswordInput = document.getElementById('admin_password');
            const adminPasswordToggle = document.getElementById('toggle_admin_password');
            const openEyeIcon = document.getElementById('admin_password_eye_open');
            const closedEyeIcon = document.getElementById('admin_password_eye_closed');

            adminPasswordToggle.addEventListener('click', () => {
                const isVisible = adminPasswordInput.type === 'text';

                adminPasswordInput.type = isVisible ? 'password' : 'text';
                adminPasswordToggle.setAttribute('aria-label', `${isVisible ? 'Tampilkan' : 'Sembunyikan'} password`);
                adminPasswordToggle.setAttribute('aria-pressed', String(!isVisible));
                openEyeIcon.classList.toggle('hidden', isVisible);
                closedEyeIcon.classList.toggle('hidden', !isVisible);
            });
        </script>
    </body>
</html>
