<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'images'])->where('is_active', true);

        // Filter by category. A category page lists its own products and those of its sub-categories
        // (the Fruits page shows Regular, World and Fresh Cut fruits together).
        if ($request->filled('category')) {
            $category = Category::where('slug', $request->query('category'))->first();
            $ids = $category
                ? Category::where('id', $category->id)->orWhere('parent_id', $category->id)->pluck('id')
                : collect();
            $query->whereIn('category_id', $ids);
        }

        // Search query
        if ($request->filled('search')) {
            $term = trim($request->query('search'));
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', "%{$term}%")
                  ->orWhere('brand', 'like', "%{$term}%")
                  ->orWhere('barcode', 'like', "%{$term}%")
                  ->orWhere('sku', 'like', "%{$term}%")
                  ->orWhere('description', 'like', "%{$term}%");
            });
        }

        // Featured products
        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if (in_array($request->query('availability'), ['out_of_stock', 'out_of_season'], true)) {
            $query->shelf($request->query('availability'));
        }

        // Sorting: whatever the shopper picks, unavailable items stay listed but after the available ones
        $query->shelfOrder();
        $sort = $request->query('sort', 'latest');
        // The reference store's sort menu: Featured, Best Selling, A-Z, Z-A, price both ways, date both ways
        match ($sort) {
            'featured' => $query->orderByDesc('is_featured')->latest(),
            'best_selling' => $query->orderByDesc(
                \Illuminate\Support\Facades\DB::table('order_items')->selectRaw('COALESCE(SUM(quantity), 0)')->whereColumn('order_items.product_id', 'products.id')
            )->latest(),
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            'name_desc' => $query->orderBy('name', 'desc'),
            'oldest' => $query->oldest(),
            default => $query->latest(),
        };

        $perPage = min(100, max(12, intval($request->query('per_page', 24))));
        return response()->json($query->paginate($perPage));
    }

    public function show($slug)
    {
        $product = Product::with(['category', 'images'])
            ->where('slug', $slug)
            ->orWhere('id', $slug)
            ->firstOrFail();

        $related = Product::where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->where('is_active', true)
            ->shelfOrder()
            ->take(6)
            ->get();

        return response()->json([
            'product' => $product,
            'related' => $related,
        ]);
    }
}

