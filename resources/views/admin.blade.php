<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#0e1012">
        <meta name="description" content="Dashboard pengelolaan konten Personal Museum.">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">

        <title>Admin Console — Personal Museum</title>

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/admin.js'])
    </head>
    <body>
        <div id="admin-app"></div>
        <noscript>Aktifkan JavaScript untuk menggunakan dashboard admin.</noscript>
    </body>
</html>
