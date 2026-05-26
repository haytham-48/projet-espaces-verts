<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'password',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Check if the user has a specific role.
     * Role is stored as a comma-separated string e.g. "garden", "plant", "garden,plant", "".
     */
    public function hasRole(string $role): bool
    {
        if (empty($this->role)) {
            return false;
        }
        $roles = array_map('trim', explode(',', $this->role));
        return in_array($role, $roles);
    }

    /**
     * Check if the user is a gardener (has 'garden' role).
     */
    public function isGardener(): bool
    {
        return $this->hasRole('garden');
    }

    /**
     * Check if the user is a plant manager (has 'plant' role).
     */
    public function isPlantManager(): bool
    {
        return $this->hasRole('plant');
    }

    /**
     * Gardens created/owned by this user.
     */
    public function jardins()
    {
        return $this->hasMany(Jardin::class, 'user_id');
    }

    /**
     * Plants created by this user.
     */
    public function plantes()
    {
        return $this->hasMany(Plante::class);
    }
}
