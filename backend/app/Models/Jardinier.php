<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Jardinier extends Authenticatable
{
    use HasFactory, HasApiTokens;

    protected $primaryKey = 'NumJardinier';
    
    protected $fillable = [
        'NomJardinier',
        'prenom',
        'date_embauche',
        'login',
        'mdp'
    ];

    protected $hidden = [
        'mdp',
    ];

    // We'll set the password field to 'mdp' instead of Laravel's default 'password'
    public function getAuthPassword()
    {
        return $this->mdp;
    }

    public function jardins()
    {
        return $this->hasMany(Jardin::class, 'jardinier_id', 'NumJardinier');
    }
}
