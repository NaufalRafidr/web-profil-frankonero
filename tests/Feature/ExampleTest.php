<?php

test('the application returns a successful response', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});

test('the admin dashboard renders its React entry point', function () {
    $response = $this->get(route('admin'));

    $response
        ->assertOk()
        ->assertSee('id="admin-app"', false);
});
