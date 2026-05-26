<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contenu extends Model
{
    use HasFactory;

    protected $primaryKey = 'idContenue';
    
    protected $fillable = [
        'jardin_id',
        'plante_id',
        'quantite',
        'date_plantation'
    ];

    public function jardin()
    {
        return $this->belongsTo(Jardin::class, 'jardin_id', 'NumJ');
    }

    public function plante()
    {
        return $this->belongsTo(Plante::class, 'plante_id', 'NumP');
    }
}
