<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plante extends Model
{
    use HasFactory;

    protected $primaryKey = 'NumP';
    
    protected $fillable = [
        'NomP',
        'origine',
        'prix',
        'user_id'
    ];

    public function contenus()
    {
        return $this->hasMany(Contenu::class, 'plante_id', 'NumP');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
