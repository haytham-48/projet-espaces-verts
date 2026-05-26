<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Default Admin User
        User::updateOrCreate(
            ['username' => 'admin'],
            [
                'name'     => 'admin',
                'password' => Hash::make('123456789'),
                'role'     => 'admin',
            ]
        );
    }
}
