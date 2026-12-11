<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShelfOrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_listing_keeps_unavailable_items_after_available_ones_and_can_filter_them(): void
    {
        $cat = Category::create(['name' => 'Test shelf', 'slug' => 'test-shelf', 'is_active' => true]);
        $make = fn (string $name, int $price, array $extra) => Product::create($extra + [
            'category_id' => $cat->id, 'name' => $name, 'slug' => $name, 'sku' => $name, 'price' => $price,
            'is_active' => true, 'availability' => 'available', 'track_stock' => false, 'stock_quantity' => 0,
        ]);
        $make('season', 1, ['availability' => 'out_of_season']);
        $make('switched-off', 2, ['availability' => 'out_of_stock']);
        $make('sold-out', 3, ['track_stock' => true]);
        $make('dear', 900, []);
        $make('cheap', 100, ['track_stock' => true, 'stock_quantity' => 5]);

        $slugs = fn (string $query) => $this->getJson("/api/v1/products?category=test-shelf&{$query}")
            ->assertOk()->json('data.*.slug');

        $this->assertSame(['cheap', 'dear', 'switched-off', 'sold-out', 'season'], $slugs('sort=price_asc'));
        $this->assertEqualsCanonicalizing(['switched-off', 'sold-out'], $slugs('availability=out_of_stock'));
        $this->assertSame(['season'], $slugs('availability=out_of_season'));
    }

    public function test_chicken_and_meat_is_added_with_priced_cuts_live_and_the_rest_hidden(): void
    {
        $parent = Category::where('slug', 'chicken-and-meat')->firstOrFail();
        $this->assertSame(6, Category::where('parent_id', $parent->id)->count());

        $slugs = $this->getJson('/api/v1/products?category=chicken-and-meat&per_page=50')->assertOk()->json('data.*.slug');
        $this->assertCount(8, $slugs);
        // listed in the order the handover shows them
        $this->assertSame(['chicken-boneless-breast-1-kg', 'chicken-curry-cut-large-1-kg'], array_slice($slugs, 0, 2));
        $this->assertSame(0, Product::where('price', 0)->where('is_active', true)->count());

        // the bundled catalogue uses the same web addresses, so pages built from it match the live shop
        $bundled = json_decode(file_get_contents(base_path('../frontend/src/data/initialCatalog.json')), true);
        $this->assertEqualsCanonicalizing($slugs, array_column(array_slice($bundled['products'], -8), 'slug'));
    }
}
