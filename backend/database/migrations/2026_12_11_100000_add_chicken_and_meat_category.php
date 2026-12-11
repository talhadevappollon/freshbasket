<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const PARENT = 'Chicken & Meat';

    private const SUBS = [
        'Fresh Chicken' => 'fresh-chicken',
        'Fresh Beef' => 'fresh-beef',
        'Fresh Veal' => 'fresh-veal',
        'Fresh Mutton' => 'fresh-mutton',
        'Frozen Meat & Seafood' => 'frozen-meat-seafood',
        'Offals' => 'offals',
    ];

    /** [sku, name, sub-category, price, unit, photo]. Prices are the handover's; no price means a hidden draft. */
    private const PRODUCTS = [
        ['FH-CM-001', 'Chicken Boneless Breast (1-Kg)', 'Fresh Chicken', 850, '1 kg', 'boneless-breast'],
        ['FH-CM-002', 'Chicken Curry Cut (Large - 1-Kg)', 'Fresh Chicken', 620, '1 kg', 'curry-cut'],
        ['FH-CM-003', 'Chicken Drumsticks (500g)', 'Fresh Chicken', 450, '500 g', 'drumsticks'],
        ['FH-CM-004', 'Chicken Keema / Mince (500g)', 'Fresh Chicken', 490, '500 g', 'mince'],
        ['FH-CM-005', 'Premium Beef Boneless (1-Kg)', 'Fresh Beef', 950, '1 kg', 'beef-boneless'],
        ['FH-CM-006', 'Mutton Curry Cut (1-Kg)', 'Fresh Mutton', 1850, '1 kg', 'mutton-curry-cut'],
        ['FH-CM-007', 'Chicken Wings (500g)', 'Fresh Chicken', 380, '500 g', 'wings'],
        ['FH-CM-008', 'Whole Chicken with Skin (1.2-Kg)', 'Fresh Chicken', 750, '1.2 kg', 'whole-chicken'],
        ['FH-CM-101', 'Chicken Boneless Cubes (500g)', 'Fresh Chicken', null, '500 g', null],
        ['FH-CM-102', 'Chicken Karahi Cut (1-Kg)', 'Fresh Chicken', null, '1 kg', null],
        ['FH-CM-103', 'Chicken Biryani Cut (1-Kg)', 'Fresh Chicken', null, '1 kg', null],
        ['FH-CM-104', 'Beef Mince / Qeema (500g)', 'Fresh Beef', null, '500 g', null],
        ['FH-CM-105', 'Beef Steaks (500g)', 'Fresh Beef', null, '500 g', null],
        ['FH-CM-106', 'Beef Nihari Cut (1-Kg)', 'Fresh Beef', null, '1 kg', null],
        ['FH-CM-107', 'Veal Boneless Cubes (500g)', 'Fresh Veal', null, '500 g', null],
        ['FH-CM-108', 'Mutton Chops (500g)', 'Fresh Mutton', null, '500 g', null],
        ['FH-CM-109', 'Mutton Trotters / Paya', 'Offals', null, '1 set', null],
    ];

    /** Additive: anything already there (matched by category name or SKU) is left as it is. */
    public function up(): void
    {
        DB::transaction(function () {
            $parentId = $this->category(self::PARENT, 'chicken-and-meat', null, (int) DB::table('categories')->max('sort_order') + 10);
            $parentOrder = (int) DB::table('categories')->where('id', $parentId)->value('sort_order');

            $ids = [];
            foreach (array_keys(self::SUBS) as $i => $name) {
                $ids[$name] = $this->category(self::PARENT . '/' . $name, self::SUBS[$name], $parentId, $parentOrder + $i + 1);
            }

            foreach (self::PRODUCTS as $i => [$sku, $name, $sub, $price, $unit, $photo]) {
                $slug = \Illuminate\Support\Str::slug($name);
                if (DB::table('products')->where('sku', $sku)->orWhere('slug', $slug)->exists()) {
                    continue;
                }
                DB::table('products')->insert([
                    'category_id' => $ids[$sub],
                    'name' => $name,
                    'slug' => $slug,
                    'sku' => $sku,
                    'brand' => 'Fresh House',
                    'price' => $price ?? 0,
                    'unit' => $unit,
                    'primary_image' => $photo ? "/home/chicken/{$photo}.jpg" : null,
                    'track_stock' => false,
                    'stock_quantity' => 0,
                    'is_featured' => $price !== null,
                    // a draft stays hidden, and cannot be ordered even if switched on before it has a price
                    'is_active' => $price !== null,
                    'availability' => $price !== null ? 'available' : 'out_of_stock',
                    // the shop lists newest first, so this keeps the handover's order
                    'created_at' => now()->subSeconds($i),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    /** Removes what up() added, keeping anything that has been ordered or still holds other products. */
    public function down(): void
    {
        DB::table('products')
            ->whereIn('sku', array_column(self::PRODUCTS, 0))
            ->whereNotIn('id', DB::table('order_items')->whereNotNull('product_id')->select('product_id'))
            ->delete();

        foreach ([...array_values(self::SUBS), 'chicken-and-meat'] as $slug) {
            DB::table('categories')
                ->where('slug', $slug)
                ->whereNotIn('id', DB::table('products')->whereNotNull('category_id')->select('category_id'))
                ->whereNotIn('id', DB::table('categories')->whereNotNull('parent_id')->pluck('parent_id'))
                ->delete();
        }
    }

    private function category(string $name, string $slug, ?int $parentId, int $order): int
    {
        $existing = DB::table('categories')->where('name', $name)->value('id');
        if ($existing) {
            return (int) $existing;
        }
        for ($i = 2, $free = $slug; DB::table('categories')->where('slug', $free)->exists(); $i++) {
            $free = "{$slug}-{$i}";
        }

        return DB::table('categories')->insertGetId([
            'name' => $name,
            'slug' => $free,
            'parent_id' => $parentId,
            'is_active' => true,
            'is_featured' => true,
            'sort_order' => $order,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
};
