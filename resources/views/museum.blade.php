<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#0b0c0d">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
        <meta
            name="description"
            content="A Journey Through Time — sebuah personal portfolio dalam pengalaman museum digital interaktif."
        >

        <title>Personal Museum — A Journey Through Time</title>

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <div id="app"></div>
        <noscript>Aktifkan JavaScript untuk menjelajahi personal museum ini.</noscript>
    </body>
</html>
