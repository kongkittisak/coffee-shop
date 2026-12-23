import React from 'react';
import { Coffee, Check, ShoppingBag, Bean } from 'lucide-react';
import type { ProductCategory, ProductItem } from '../types/coffee';

interface ProductCatalogPageProps {
  category: ProductCategory;
  products: ProductItem[];
  cartCount: number;
  onAddToCart: (product: ProductItem, option: string) => void;
  onGoToOrders: () => void;
}

function ProductMedia({ product }: { product: ProductItem }) {
  const [imgFailed, setImgFailed] = React.useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-t-lg bg-[#ECEAE3]">
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Curated minimalist tasting-note card for secondary catalog items
  const roastFillPct =
    product.roastLevel === 'คั่วอ่อน'
      ? '30%'
      : product.roastLevel === 'คั่วกลางอ่อน'
      ? '42%'
      : product.roastLevel === 'คั่วกลาง'
      ? '56%'
      : product.roastLevel === 'คั่วกลางเข้ม'
      ? '74%'
      : '90%';

  return (
    <div
      className={`flex aspect-[4/3] w-full flex-col justify-between rounded-t-lg border-b border-[#DFDDD5]/70 p-6 ${
        product.accentTone || 'bg-[#ECEAE3]'
      }`}
    >
      <div className="flex items-center justify-between text-xs text-[#5F5B54]">
        <span>{product.origin || 'โรงคั่วบ้านไม้'}</span>
        {product.category === 'bean' ? (
          <Bean className="h-4 w-4 text-[#1F4A3C]/70" />
        ) : (
          <Coffee className="h-4 w-4 text-[#1F4A3C]/70" />
        )}
      </div>

      <div className="space-y-2">
        <p className="font-display text-xl font-medium leading-snug text-[#171614]">
          {product.name.split(' (')[0]}
        </p>
        <p className="text-xs text-[#5F5B54]">{product.subtitle}</p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#5F5B54]">
          <span>ระดับการคั่ว: {product.roastLevel || 'คั่วกลาง'}</span>
          {product.weight && <span>{product.weight}</span>}
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-[#1F4A3C]"
            style={{ width: roastFillPct }}
          />
        </div>
      </div>
    </div>
  );
}

export function ProductCatalogPage({
  category,
  products,
  cartCount,
  onAddToCart,
  onGoToOrders,
}: ProductCatalogPageProps) {
  const [roastFilter, setRoastFilter] = React.useState<string>('ทั้งหมด');
  const [selectedOptions, setSelectedOptions] = React.useState<
    Record<string, string>
  >({});
  const [justAddedId, setJustAddedId] = React.useState<string | null>(null);

  const roastOptions = React.useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.roastLevel) set.add(p.roastLevel);
    });
    return ['ทั้งหมด', ...Array.from(set)];
  }, [products]);

  const filteredProducts =
    roastFilter === 'ทั้งหมด'
      ? products
      : products.filter((p) => p.roastLevel === roastFilter);

  const isCoffee = category === 'coffee';

  const handleAdd = (product: ProductItem) => {
    const option =
      selectedOptions[product.id] ||
      product.servingOptions?.[0] ||
      'มาตรฐาน';
    onAddToCart(product, option);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1000);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-[#DFDDD5] pb-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="text-xs text-[#5F5B54]">
            {isCoffee
              ? 'เมนูเครื่องดื่มสด · สกัดใหม่แก้วต่อแก้ว'
              : 'เมล็ดกาแฟคั่วสด · เลือกระดับการบดได้ฟรี'}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[#171614]">
            {isCoffee ? 'เมนูกาแฟต่างๆ' : 'เมนูขายเมล็ดกาแฟ'}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#5F5B54]">
            {isCoffee
              ? 'เลือกเครื่องดื่มแก้วโปรดและระดับความหวาน จากนั้นไปที่หน้าคำสั่งซื้อเพื่อเลือกวิธีรับที่ร้านหรือจัดส่งและชำระเงินผ่าน PromptPay QR Code'
              : 'คัดสรรเมล็ดกาแฟไทยและต่างประเทศ คั่วสดใหม่ทุกสัปดาห์ บรรจุถุงวาล์วเก็บกลิ่นหอมพร้อมส่งถึงบ้าน'}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToOrders}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1F4A3C] px-5 text-sm font-medium text-white transition-colors hover:bg-[#16362B] whitespace-nowrap shrink-0"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>ตะกร้าและคำสั่งซื้อ</span>
          {cartCount > 0 && (
            <span className="font-mono text-xs tabular-nums">({cartCount})</span>
          )}
        </button>
      </div>

      {/* Filter bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="กรองตามระดับการคั่ว"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#ECEAE3] p-1"
        >
          {roastOptions.map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={roastFilter === option}
              onClick={() => setRoastFilter(option)}
              className={`h-9 cursor-pointer rounded-md px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                roastFilter === option
                  ? 'bg-white text-[#171614] shadow-xs'
                  : 'text-[#5F5B54] hover:text-[#171614]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#5F5B54] tabular-nums">
          แสดง {filteredProducts.length} รายการ
        </p>
      </div>

      {/* Product Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {filteredProducts.map((product) => {
          const currentOption =
            selectedOptions[product.id] ||
            product.servingOptions?.[0] ||
            'มาตรฐาน';
          const isAdded = justAddedId === product.id;

          return (
            <article
              key={product.id}
              className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#DFDDD5] bg-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <ProductMedia product={product} />

                <div className="space-y-3 p-5">
                  <div className="flex items-center gap-2 text-xs text-[#5F5B54]">
                    <span>{product.roastLevel}</span>
                    {product.weight && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{product.weight}</span>
                      </>
                    )}
                    {product.origin && !product.weight && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.origin}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-base font-semibold leading-snug text-[#171614]">
                      {product.name}
                    </h2>
                    <span className="font-mono text-[15px] font-medium tabular-nums text-[#171614] whitespace-nowrap shrink-0">
                      ฿{product.price}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#5F5B54]">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#ECEAE3] p-5 pt-4">
                {product.servingOptions && product.servingOptions.length > 0 && (
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-medium text-[#5F5B54]">
                      {isCoffee ? 'ตัวเลือกการเสิร์ฟ' : 'รูปแบบเมล็ด / การบด'}
                    </span>
                    <select
                      value={currentOption}
                      onChange={(e) =>
                        setSelectedOptions((prev) => ({
                          ...prev,
                          [product.id]: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-md border border-[#DFDDD5] bg-[#F6F5F1] px-3 text-xs text-[#171614] focus:border-[#1F4A3C] focus:outline-none"
                    >
                      {product.servingOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => handleAdd(product)}
                  className={`flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    isAdded
                      ? 'bg-[#1F4A3C] text-white'
                      : 'border border-[#1F4A3C] bg-white text-[#1F4A3C] hover:bg-[#1F4A3C] hover:text-white'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>เพิ่มลงคำสั่งซื้อแล้ว</span>
                    </>
                  ) : (
                    <span>เพิ่มลงตะกร้า</span>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
