<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ConvertUserImages extends Command
{
    protected $signature = 'users:convert-images';
    protected $description = 'Convert user images to base64 and store in image_url column';

    public function handle()
    {
        $this->info('Starting image conversion...');
        
        $storagePath = storage_path('app/public/jeb_images/users/');
        $converted = 0;
        
        // Convert users 1-52
        for ($i = 1; $i <= 52; $i++) {
            $imagePath = $storagePath . $i . '.png';
            
            if (file_exists($imagePath)) {
                try {
                    $imageData = file_get_contents($imagePath);
                    $base64 = base64_encode($imageData);
                    $mimeType = 'image/png';
                    $avatarBase64 = 'data:' . $mimeType . ';base64,' . $base64;
                    
                    DB::table('jeb_users')
                        ->where('id', $i)
                        ->update([
                            'has_image' => true,
                            'image_path' => null,
                            'image_url' => $avatarBase64
                        ]);
                    
                    $this->info("Converted user $i - " . round(strlen($avatarBase64) / 1024) . "KB");
                    $converted++;
                } catch (\Exception $e) {
                    $this->error("Error converting user $i: " . $e->getMessage());
                }
            }
        }
        
        $this->info("Conversion complete. Total converted: $converted users");
        return 0;
    }
}
