<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('the public endpoint returns null before content is published', function () {
    $this
        ->getJson(route('portfolio-content.show'))
        ->assertOk()
        ->assertExactJson(['content' => null]);
});

test('a guest cannot read admin portfolio content', function () {
    $this
        ->getJson(route('admin.portfolio-content.show'))
        ->assertUnauthorized();
});

test('a guest cannot update portfolio content', function () {
    $this
        ->putJson(route('admin.portfolio-content.update'), [
            'content' => ['site' => ['name' => 'Private draft']],
        ])
        ->assertUnauthorized();

    $this->assertDatabaseEmpty('portfolio_contents');
});

test('an authenticated admin publishes content for every visitor', function () {
    $draftContent = ['site' => ['name' => 'Draft museum']];
    $publishedContent = ['site' => ['name' => 'Published museum']];

    $this
        ->withSession(['admin_authenticated' => true])
        ->putJson(route('admin.portfolio-content.update'), [
            'content' => $draftContent,
            'published_content' => $publishedContent,
        ])
        ->assertOk()
        ->assertJsonPath('content.site.name', 'Draft museum')
        ->assertJsonPath('published_content.site.name', 'Published museum');

    $this->assertDatabaseHas('portfolio_contents', [
        'id' => 1,
        'draft_content' => json_encode($draftContent),
        'published_content' => json_encode($publishedContent),
    ]);

    $this
        ->getJson(route('portfolio-content.show'))
        ->assertOk()
        ->assertExactJson(['content' => $publishedContent]);
});

test('saving a draft does not replace the published content', function () {
    $publishedContent = ['site' => ['name' => 'Published museum']];

    $this
        ->withSession(['admin_authenticated' => true])
        ->putJson(route('admin.portfolio-content.update'), [
            'content' => ['site' => ['name' => 'Initial draft']],
            'published_content' => $publishedContent,
        ])
        ->assertOk();

    $this
        ->withSession(['admin_authenticated' => true])
        ->putJson(route('admin.portfolio-content.update'), [
            'content' => ['site' => ['name' => 'Updated draft']],
        ])
        ->assertOk()
        ->assertJsonPath('content.site.name', 'Updated draft')
        ->assertJsonPath('published_content.site.name', 'Published museum');

    $this
        ->getJson(route('portfolio-content.show'))
        ->assertOk()
        ->assertExactJson(['content' => $publishedContent]);
});

test('an authenticated admin receives 422 for an invalid content structure', function () {
    $this
        ->withSession(['admin_authenticated' => true])
        ->putJson(route('admin.portfolio-content.update'), [
            'content' => ['unexpected' => 'value'],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['content'])
        ->assertJsonPath('errors.content.0', 'Struktur konten dashboard tidak valid.');

    $this->assertDatabaseEmpty('portfolio_contents');
});
