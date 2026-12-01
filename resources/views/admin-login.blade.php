<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#0e1012">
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
                    <label class="grid gap-2 text-xs text-white/55">Password<input name="password" type="password" autocomplete="current-password" required class="min-h-11 border border-white/10 bg-[#0d0f11] px-3.5 text-sm text-white outline-none focus:border-gold/70"></label>
                    @error('password')<p role="alert" class="text-sm text-red-300">{{ $message }}</p>@enderror
                    <button type="submit" class="mt-2 min-h-11 bg-gold px-5 text-xs font-bold uppercase tracking-[0.16em] text-ink">Masuk</button>
                </form>
            </section>
        </main>
    </body>
</html>
