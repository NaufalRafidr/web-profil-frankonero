<?php

use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('an authenticated admin can delete a contact message', function () {
    $message = ContactMessage::query()->create([
        'name' => 'Frank Onero',
        'email' => 'frank@example.com',
        'subject' => 'Project inquiry',
        'message' => 'I would like to discuss a project.',
    ]);

    $this
        ->withSession(['admin_authenticated' => true])
        ->deleteJson(route('admin.contact-messages.destroy', $message))
        ->assertOk()
        ->assertJson(['message' => 'Pesan berhasil dihapus.']);

    $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);
});

test('a guest cannot delete a contact message', function () {
    $message = ContactMessage::query()->create([
        'name' => 'Frank Onero',
        'email' => 'frank@example.com',
        'subject' => 'Project inquiry',
        'message' => 'I would like to discuss a project.',
    ]);

    $this
        ->deleteJson(route('admin.contact-messages.destroy', $message))
        ->assertUnauthorized();

    $this->assertDatabaseHas('contact_messages', ['id' => $message->id]);
});
