<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Jardin extends Model
{
    use HasFactory;

    protected $primaryKey = 'NumJ';
    
    protected $fillable = [
        'nomJardin',
        'adresse',
        'ville',
        'superficie',
        'jardinier_id',
        'user_id',
    ];

    /**
     * The User who owns/created this garden.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function jardinier()
    {
        return $this->belongsTo(Jardinier::class, 'jardinier_id', 'NumJardinier');
    }

    public function contenus()
    {
        return $this->hasMany(Contenu::class, 'jardin_id', 'NumJ');
    }
}
