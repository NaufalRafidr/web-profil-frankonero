<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminSettingsController;
use App\Http\Controllers\ContactMessageController;

Route::view('/', 'museum');
Route::get('/admin/login', [AdminAuthController::class, 'show'])->name('admin.login');
Route::post('/admin/login', [AdminAuthController::class, 'store'])->middleware('throttle:5,1')->name('admin.login.store');
Route::post('/admin/logout', [AdminAuthController::class, 'destroy'])->middleware('admin.auth')->name('admin.logout');
Route::post('/contact-messages', [ContactMessageController::class, 'store'])->middleware('throttle:5,1')->name('contact-messages.store');
Route::middleware('admin.auth')->group(function () {
    Route::view('/admin', 'admin')->name('admin');
    Route::post('/admin/settings/password', [AdminSettingsController::class, 'updatePassword'])->middleware('throttle:5,1')->name('admin.settings.password');
    Route::get('/admin/contact-messages', [ContactMessageController::class, 'index'])->name('admin.contact-messages.index');
    Route::get('/admin/contact-messages/{contactMessage}', [ContactMessageController::class, 'show'])->name('admin.contact-messages.show');
    Route::delete('/admin/contact-messages/{contactMessage}', [ContactMessageController::class, 'destroy'])->name('admin.contact-messages.destroy');
});
Route::view('/journey/{slug}', 'museum')->name('journey.show');
Route::view('/projects/{slug}', 'museum')->name('projects.show');
