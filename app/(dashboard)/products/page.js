import {getBranch,localProducts} from "@/lib/branches";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils/format";
import ImportButton from "@/components/products/ImportButton";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();

  const params = await searchParams;
  const search = params?.q || "";
  const categoryId = params?.category || "";

  let query = supabase
    .from("products")
    .select("id, name, sku, selling_price, stock_quantity, is_active, track_stock, product_variants(id,shop_id,is_active,stock_quantity,selling_price), categories(name), product_images(url, is_primary)")
    .eq("shop_id", profile.shop_id)
    .order("created_at", { ascending: false });

  if (search) query = query.ilike("name", `%${search}%`);
  if (categoryId) query = query.eq("category_id", categoryId);

  const { data: catalog } = await query;
  const products=localProducts(catalog??[],await getBranch());

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .eq("shop_id", profile.shop_id)
    .eq("is_active", true)
    .order("name");

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">{products?.length ?? 0} products</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ImportButton />
          <Link
            href="/products/new"
            className="inline-flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap gap-3 mb-6">
        <input
          name="q"
          defaultValue={search}
          placeholder="Search products..."
          className="h-10 min-w-0 w-full sm:flex-1 sm:max-w-sm rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
        <select
          name="category"
          defaultValue={categoryId}
          className="h-10 max-w-full min-w-0 flex-1 sm:flex-none rounded-lg border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button type="submit" className="h-10 px-4 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
          Filter
        </button>
        {(search || categoryId) && (
          <Link href="/products" className="h-10 px-4 flex items-center text-sm text-gray-500 hover:text-gray-900">
            Clear
          </Link>
        )}
      </form>

      {/* Product list */}
      {!products?.length ? (
        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <p className="font-medium text-gray-900 mb-1">No products yet</p>
          <p className="text-sm text-gray-500 mb-4">Add your first product to get started.</p>
          <Link href="/products/new" className="inline-flex items-center gap-2 bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
            Add product
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Category</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Stock</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((item) => {
                const options=item.product_variants?.filter(v=>v.shop_id===profile.shop_id&&v.is_active)??[];
                const product=options.length?{...item,stock_quantity:options.reduce((sum,v)=>sum+v.stock_quantity,0),selling_price:Math.min(...options.map(v=>v.selling_price))}:item;
                const image = product.product_images?.find((i) => i.is_primary) ?? product.product_images?.[0];
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0 overflow-hidden">
                          {image ? (
                            <img src={image.url} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          {product.sku && <p className="text-xs text-gray-400">SKU: {product.sku}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                      {product.categories?.name ?? <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">
                      {options.length>1?"From ":""}{formatCurrency(product.selling_price)}
                    </td>
                    <td className="px-4 py-3 text-right hidden sm:table-cell">
                      {product.track_stock ? (
                        <span className={product.stock_quantity <= 5 ? "text-red-600 font-medium" : "text-gray-700"}>
                          {product.stock_quantity}
                        </span>
                      ) : (
                        <span className="text-gray-400">∞</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        product.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/products/${product.id}`}
                        className="text-sm text-gray-500 hover:text-gray-900 font-medium"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
