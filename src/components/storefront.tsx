"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, Check, Flower2, Heart, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { SiFacebook, SiInstagram, SiTiktok } from "@icons-pack/react-simple-icons";
import type { Product } from "@/lib/products";

type CartLine = { id: string; quantity: number };

const money = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  maximumFractionDigits: 0,
});

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94772170750").replace(/\D/g, "");
const socialProfiles = [
  { name: "Instagram", Icon: SiInstagram, href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/bloom_ie26/" },
  { name: "TikTok", Icon: SiTiktok, href: process.env.NEXT_PUBLIC_TIKTOK_URL || "https://www.tiktok.com/@bloomie406" },
  { name: "Facebook", Icon: SiFacebook, href: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/share/1DT51nFQ16/" },
];

function imageSet(imageUrl: string) {
  if (!imageUrl.startsWith("/products/") || !imageUrl.endsWith("-960.webp")) return undefined;
  return `${imageUrl.replace("-960.webp", "-480.webp")} 480w, ${imageUrl} 960w`;
}

export function Storefront({ products }: { products: Product[] }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);
  const [cartNotice, setCartNotice] = useState("");
  const noticeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("bloomie-cart");
      if (saved) setCart(JSON.parse(saved) as CartLine[]);
    } catch {
      window.localStorage.removeItem("bloomie-cart");
    }
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (cartReady) window.localStorage.setItem("bloomie-cart", JSON.stringify(cart));
  }, [cart, cartReady]);

  useEffect(() => () => {
    if (noticeTimeout.current) clearTimeout(noticeTimeout.current);
  }, []);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + (product?.price_lkr ?? 0) * item.quantity;
  }, 0);

  function addToCart(product: Product) {
    if (product.is_sold_out) return;
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { id: product.id, quantity: 1 }];
    });
    setCartNotice(`${product.name} added to your bag`);
    if (noticeTimeout.current) clearTimeout(noticeTimeout.current);
    noticeTimeout.current = setTimeout(() => setCartNotice(""), 2600);
  }

  function changeQuantity(id: string, delta: number) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  }

  function removeFromCart(id: string) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  function createWhatsAppLink() {
    const lines = cart.flatMap((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return [];
      return [`${product.name} x${item.quantity} — ${money.format(product.price_lkr * item.quantity)}`];
    });
    const message = [
      "Hello Bloomie! I'd like to order:",
      "",
      ...lines,
      "",
      `Order total: ${money.format(cartTotal)}`,
      "",
      "My name:",
      "Delivery address:",
      "Delivery note (optional):",
      "",
      "Please confirm availability and delivery details. Thank you!",
    ].join("\n");
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  const heroProduct = products.find((product) => product.slug === "ruby-and-ivory-bouquet") ?? products[0];

  return (
    <main>
      <div className="announcement">
        <span>Made for the moments that matter</span>
      </div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Bloomie home">
          <img src="/brand/bloomie-logo.webp" alt="Bloomie" width="70" height="70" />
          <span className="brand-name">Bloomie<span>handmade bouquets</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#bouquets">Bouquets</a>
          <a href="#occasions">Find your moment</a>
          <a href="#story">Our little studio</a>
        </nav>
        <nav className="mobile-nav" aria-label="Main navigation">
          <a href="#bouquets">Bouquets</a>
          <a href="#occasions">Occasions</a>
          <a href="#story">Our story</a>
        </nav>
        <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}>
          <ShoppingBag size={19} strokeWidth={1.7} />
          <span>Bag</span><b>{cartCount}</b>
        </button>
      </header>

      <section className="hero" id="home">
        <Flower2 className="floating-flower hero-flower-one" size={27} strokeWidth={1.2} aria-hidden="true" />
        <Flower2 className="floating-flower hero-flower-two" size={19} strokeWidth={1.2} aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> A bouquet, made by hand</p>
          <h1>A little bloom<br />for every <em>big feeling.</em></h1>
          <p className="hero-description">Thoughtful handmade bouquets for birthdays, wedding days, proposals, and all the lovely reasons in between.</p>
          <a className="primary-link" href="#bouquets">Find your bouquet <ArrowRight size={17} /></a>
          <div className="hero-note"><span>01</span><span>Made slowly. Given wholeheartedly.</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-photo-wrap">
            {heroProduct && <img className="hero-photo" src={heroProduct.image_url} alt={heroProduct.name} />}
          </div>
          <div className="photo-caption"><span>THE BLOOMIE EDIT</span><span>Handmade, always <Heart size={13} /></span></div>
          <div className="hero-stamp" aria-hidden="true"><span>GIVE A LITTLE</span><b>♥</b><span>FEEL A LOT</span></div>
          <div className="hero-index" aria-hidden="true">B / 01</div>
        </div>
        <a className="scroll-hint" href="#bouquets" aria-label="Scroll to bouquets"><ArrowDownRight size={18} /> SCROLL A LITTLE</a>
      </section>

      <section className="bouquet-section" id="bouquets">
        <div className="section-heading">
          <div><p className="eyebrow">A small collection, made with feeling</p><h2>Meet your <em>Bloomie.</em></h2></div>
          <p>Every bouquet is made by hand, so every little detail gets its own kind of love.</p>
        </div>
        {products.length > 0 ? <div className="product-grid">
          {products.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap">
                <img src={product.image_url} srcSet={imageSet(product.image_url)} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 23vw" alt={product.name} />
                <span className="product-index">0{index + 1}</span>
                {product.is_sold_out && <span className="sold-out-label">Made to order / unavailable</span>}
                {product.featured && <span className="product-ribbon">A little favourite</span>}
              </div>
              <div className="product-info">
                <div><h3>{product.name}</h3><p>{product.description}</p></div>
                <div className="product-buy-row">
                  <strong>{money.format(product.price_lkr)}</strong>
                  <button className="add-button" onClick={() => addToCart(product)} disabled={product.is_sold_out} aria-label={`Add ${product.name} to bag`}>
                    {product.is_sold_out ? "Unavailable" : <><Plus size={16} /> Add to bag</>}
                  </button>
                </div>
                {product.occasions.length > 0 && <p className="occasion-tags">{product.occasions.slice(0, 3).join(" · ")}</p>}
              </div>
            </article>
          ))}
        </div> : <p className="empty-products">New handmade bouquets are on their way. Check back soon.</p>}
      </section>

      <section className="occasion-section" id="occasions">
        <Flower2 className="floating-flower occasion-flower" size={25} strokeWidth={1.15} aria-hidden="true" />
        <div className="occasion-intro"><p className="eyebrow">For the words you can't quite say</p><h2>What are we<br /><em>celebrating?</em></h2><p>A handmade bouquet makes the big days feel even more yours.</p></div>
        <div className="occasion-list">
          <a href="#bouquets"><span>01</span><b>Birthday wishes</b><ArrowRight size={18} /></a>
          <a href="#bouquets"><span>02</span><b>Wedding days</b><ArrowRight size={18} /></a>
          <a href="#bouquets"><span>03</span><b>The big question</b><ArrowRight size={18} /></a>
          <a href="#bouquets"><span>04</span><b>Just because</b><ArrowRight size={18} /></a>
        </div>
        <div className="occasion-mark" aria-hidden="true">B.</div>
      </section>

      <section className="story-section" id="story">
        <Flower2 className="floating-flower story-flower-accent" size={23} strokeWidth={1.15} aria-hidden="true" />
        <div className="story-mark"><span>SMALL BATCH</span><span className="story-flower">✳</span><span>BIG FEELING</span></div>
        <div className="story-copy"><p className="eyebrow">A note from Bloomie</p><h2>Made by hand.<br />Meant to be <em>remembered.</em></h2><p>We make bouquets for the moments that stay with you. Choose a Bloomie, add it to your bag, and send your order straight to us on WhatsApp.</p><a className="light-link" href="#bouquets">Find your Bloomie <ArrowRight size={16} /></a></div>
      </section>

      <section className="delivery-note"><Flower2 className="floating-flower gift-flower" size={23} strokeWidth={1.2} aria-hidden="true" /><span className="delivery-spark">✳</span><div><h2>A lovely surprise,<br /><em>for someone you love.</em></h2><p>Send a little Bloomie to your favourite person. We’ll confirm delivery details with you on WhatsApp.</p></div><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" aria-label="Message Bloomie on WhatsApp"><ArrowRight size={20} /></a></section>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-intro"><a className="footer-brand" href="#home">Bloomie<span>handmade bouquets</span></a><p>For life's lovely little moments. Made by hand, given with love.</p><a className="footer-whatsapp" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">Say hello on WhatsApp <ArrowRight size={15} /></a></div>
          <div className="footer-column"><h3>Explore</h3><a href="#bouquets">All bouquets</a><a href="#occasions">Find an occasion</a><a href="#story">Our little studio</a></div>
          <div className="footer-column footer-socials"><h3>Follow the blooms</h3><div className="social-list">{socialProfiles.map(({ name, Icon, href }) => href ? <a className="social-link" href={href} key={name} target="_blank" rel="noreferrer" aria-label={`Bloomie on ${name}`}><Icon size={17} strokeWidth={1.7} /><span>{name}</span><ArrowRight size={12} /></a> : <span className="social-link social-link-pending" key={name}><Icon size={17} strokeWidth={1.7} /><span>{name}</span></span>)}</div></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Bloomie</span><span>Made by hand, with love.</span><a href="/admin">Studio login</a></div>
      </footer>

      {cartCount > 0 && !cartOpen && <button className="floating-cart" onClick={() => setCartOpen(true)} aria-label={`View bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}, total ${money.format(cartTotal)}`}>
        <span className="floating-cart-icon"><ShoppingBag size={19} strokeWidth={1.8} /><b>{cartCount}</b></span>
        <span className="floating-cart-copy"><strong>View bag</strong><small>{money.format(cartTotal)}</small></span>
        <ArrowRight className="floating-cart-arrow" size={16} />
      </button>}

      {cartNotice && <div className="cart-toast" role="status" aria-live="polite" aria-atomic="true"><span className="cart-toast-check"><Check size={15} strokeWidth={2.5} /></span><span>{cartNotice}</span></div>}

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="drawer-head"><div><p className="eyebrow">A good choice</p><h2 id="cart-title">Your little bag <span>({cartCount})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X size={21} /></button></div>
          {cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={28} /><p>Your bag is waiting for a Bloomie.</p><button className="text-action" onClick={() => setCartOpen(false)}>Explore the bouquets <ArrowRight size={15} /></button></div> : <>
            <div className="cart-lines">{cart.map((item) => {
              const product = products.find((entry) => entry.id === item.id);
              if (!product) return null;
              return <div className="cart-line" key={item.id}>
                <img src={product.image_url} alt="" />
                <div className="cart-line-info">
                  <b>{product.name}</b>
                  <span>{money.format(product.price_lkr)} each</span>
                  <div className="quantity-control">
                    <button onClick={() => changeQuantity(item.id, -1)} disabled={item.quantity <= 1} aria-label={`Decrease ${product.name} quantity`}><Minus size={15} /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${product.name}`}><Plus size={15} /></button>
                  </div>
                </div>
                <div className="cart-line-actions">
                  <strong>{money.format(product.price_lkr * item.quantity)}</strong>
                  <button className="remove-cart-item" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${product.name} from bag`} title="Remove from bag"><X size={17} /></button>
                </div>
              </div>;
            })}</div>
            <div className="cart-summary"><div><span>Subtotal</span><strong>{money.format(cartTotal)}</strong></div><p>Delivery details and any delivery fee will be confirmed with Bloomie on WhatsApp.</p><a className="whatsapp-order" href={createWhatsAppLink()} target="_blank" rel="noreferrer">Order on WhatsApp <ArrowRight size={18} /></a><small>WhatsApp will open with your order. Review it and tap Send to place your request.</small></div>
          </>}
        </aside>
      </div>}
    </main>
  );
}