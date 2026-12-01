<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

class AdminPassword
{
    public function check(string $password): bool
    {
        $storedHash = $this->storedHash();

        if ($storedHash !== null) {
            return Hash::check($password, $storedHash);
        }

        return hash_equals((string) config('admin.password'), $password);
    }

    public function update(string $password): void
    {
        DB::table('admin_settings')->updateOrInsert(
            ['key' => 'admin_password_hash'],
            ['value' => Hash::make($password), 'updated_at' => now()],
        );
    }

    private function storedHash(): ?string
    {
        if (! Schema::hasTable('admin_settings')) {
            return null;
        }

        $hash = DB::table('admin_settings')
            ->where('key', 'admin_password_hash')
            ->value('value');

        return is_string($hash) && $hash !== '' ? $hash : null;
    }
}
