"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, LogOut, Plus, Save, Trash2, X } from "lucide-react";
import { getBrowserSupabaseClient } from "@/lib/supabase/browser";
import type { Product } from "@/lib/products";

type PanelState = "checking" | "configure" | "signed-out" | "denied" | "ready";
type ProductForm = { name: string; description: string; price: string; imageUrl: string; published: boolean; soldOut: boolean; occasions: string };

const emptyForm: ProductForm = { name: "", description: "", price: "", imageUrl: "", published: true, soldOut: false, occasions: "" };

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function AdminPanel() {
  const supabase = getBrowserSupabaseClient();
  const [panelState, setPanelState] = useState<PanelState>("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadProducts() {
    if (!supabase) return;
    const { data, error } = await supabase.from("products").select("*").order("sort_order");
    if (error) {
      setNotice("Could not load products. Check the Supabase table and access policies.");
      return;
    }
    setProducts((data ?? []) as Product[]);
  }

  async function checkSession() {
    if (!supabase) {
      setPanelState("configure");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setPanelState("signed-out");
      return;
    }
    const { data: isAdmin, error } = await supabase.rpc("is_bloomie_admin");
    if (error || !isAdmin) {
      await supabase.auth.signOut();
      setPanelState("denied");
      return;
    }
    setPanelState("ready");
    await loadProducts();
  }

  useEffect(() => {
    void checkSession();
  }, [supabase]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPassword("");
    if (error) setNotice("Sign-in failed. Check the admin email and password.");
    else await checkSession();
    setBusy(false);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setProducts([]);
    setPanelState("signed-out");
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setImageFile(null);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price_lkr),
      imageUrl: product.image_url,
      published: product.is_published,
      soldOut: product.is_sold_out,
      occasions: product.occasions.join(", "),
    });
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setImageFile(null);
    setForm(emptyForm);
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const price = Number(form.price);
    if (!form.name.trim() || !Number.isInteger(price) || price < 1) {
      setNotice("Add a product name and a whole-number price in LKR.");
      return;
    }
    if (!editingId && !imageFile) {
      setNotice("Choose a product photo before adding the product.");
      return;
    }
    if (imageFile && (!imageFile.type.startsWith("image/") || imageFile.size > 5 * 1024 * 1024)) {
      setNotice("Choose an image file smaller than 5 MB.");
      return;
    }

    setBusy(true);
    setNotice("");
    let imageUrl = form.imageUrl;
    if (imageFile) {
      const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("products").upload(path, imageFile, { upsert: false, contentType: imageFile.type });
      if (uploadError) {
        setNotice("Image upload failed. Check the product image storage policy.");
        setBusy(false);
        return;
      }
      imageUrl = supabase.storage.from("products").getPublicUrl(path).data.publicUrl;
    }

    const productData = {
      name: form.name.trim(),
      slug: `${slugify(form.name)}-${(editingId ?? crypto.randomUUID()).slice(0, 8)}`,
      description: form.description.trim(),
      price_lkr: price,
      image_url: imageUrl,
      occasions: form.occasions.split(",").map((item) => item.trim()).filter(Boolean),
      is_published: form.published,
      is_sold_out: form.soldOut,
    };
    const result = editingId
      ? await supabase.from("products").update(productData).eq("id", editingId)
      : await supabase.from("products").insert(productData);

    if (result.error) setNotice("Product could not be saved. Check the product fields and database policies.");
    else {
      setNotice(editingId ? "Product updated." : "Product added.");
      resetForm();
      await loadProducts();
    }
    setBusy(false);
  }

  async function toggleProduct(product: Product, field: "is_published" | "is_sold_out") {
    if (!supabase) return;
    const { error } = await supabase.from("products").update({ [field]: !product[field] }).eq("id", product.id);
    if (error) setNotice("Could not update product status.");
    else await loadProducts();
  }

  async function deleteProduct(product: Product) {
    if (!supabase || !window.confirm(`Remove ${product.name}? This cannot be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) setNotice("Could not remove this product.");
    else {
      setNotice("Product removed.");
      await loadProducts();
    }
  }

  return <main className="admin-shell">
    <header className="admin-topbar"><a className="admin-brand" href="/"><img src="/brand/bloomie-logo.webp" alt="" width="46" height="46" />Bloomie <span>STUDIO</span></a><a className="back-to-shop" href="/"><ArrowLeft size={15} /> View shop</a></header>
    {panelState === "configure" ? <section className="admin-gate"><p className="eyebrow">Private product studio</p><h1>One last setup<br /><em>before sign-in.</em></h1><p>Connect the private Supabase project to enable product management. The storefront is already available with the sample catalog.</p><div className="setup-callout"><b>Owner setup required</b><span>Follow the Supabase steps in README.md. No admin password is stored in this app or repository.</span></div></section> : null}
    {panelState === "checking" ? <section className="admin-gate"><p className="eyebrow">Bloomie Studio</p><h1>Checking your<br /><em>private space.</em></h1></section> : null}
    {panelState === "denied" ? <section className="admin-gate"><p className="eyebrow">Private product studio</p><h1>This account<br /><em>is not an admin.</em></h1><p>Ask the owner to authorize this account in Supabase, then sign in with the correct admin email.</p><button className="admin-primary" onClick={() => setPanelState("signed-out")}>Back to sign in</button></section> : null}
    {panelState === "signed-out" ? <section className="admin-gate"><p className="eyebrow">Private product studio</p><h1>Welcome back,<br /><em>Bloomie.</em></h1><p>Sign in with the owner's authorized email and password to manage the bouquet collection.</p><form className="admin-login" onSubmit={signIn}><label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label><button className="admin-primary" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button></form>{notice && <p className="admin-notice" role="status">{notice}</p>}</section> : null}
    {panelState === "ready" ? <section className="admin-content"><div className="admin-heading"><div><p className="eyebrow">Your private product studio</p><h1>Make room for<br /><em>something lovely.</em></h1></div><button className="admin-signout" onClick={signOut}><LogOut size={16} /> Sign out</button></div>
      <div className="admin-columns"><form className="product-form" onSubmit={saveProduct}><div className="form-title"><div><p className="eyebrow">{editingId ? "Edit bouquet" : "New in the collection"}</p><h2>{editingId ? "Refine the details" : "Add a bouquet"}</h2></div>{editingId && <button className="icon-button" type="button" onClick={resetForm} aria-label="Cancel edit"><X size={19} /></button>}</div>
        <label>Product name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Short description<textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label>Price in LKR<input required type="number" min="1" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label>
        <label>Occasions <span className="field-hint">Separate with commas</span><input value={form.occasions} onChange={(event) => setForm({ ...form, occasions: event.target.value })} placeholder="Birthday, Wedding" /></label>
        <label className="upload-field"><ImagePlus size={19} /><span>{imageFile?.name ?? (editingId ? "Replace product photo (optional)" : "Choose product photo")}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} /></label>
        <label className="check-row"><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Show in the public shop</label>
        <label className="check-row"><input type="checkbox" checked={form.soldOut} onChange={(event) => setForm({ ...form, soldOut: event.target.checked })} /> Mark as sold out</label>
        <button className="admin-primary" disabled={busy}>{busy ? "Saving..." : <>{editingId ? <Save size={16} /> : <Plus size={17} />} {editingId ? "Save changes" : "Add to collection"}</>}</button>
        {notice && <p className="admin-notice" role="status">{notice}</p>}
      </form>
      <div className="admin-product-list"><div className="form-title"><div><p className="eyebrow">Your collection</p><h2>{products.length} bouquets</h2></div></div>{products.length === 0 ? <p className="admin-empty">No products yet. Add the first bouquet to your collection.</p> : products.map((product) => <article className="admin-product" key={product.id}><img src={product.image_url} alt="" /><div className="admin-product-detail"><b>{product.name}</b><span>{new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 }).format(product.price_lkr)}</span><small>{product.is_published ? "Published" : "Hidden"}{product.is_sold_out ? " · Sold out" : ""}</small></div><div className="admin-product-actions"><button onClick={() => startEdit(product)} aria-label={`Edit ${product.name}`}>Edit</button><button onClick={() => void toggleProduct(product, "is_published")} aria-label={`${product.is_published ? "Hide" : "Publish"} ${product.name}`}>{product.is_published ? "Hide" : "Publish"}</button><button onClick={() => void toggleProduct(product, "is_sold_out")} aria-label={`Change availability for ${product.name}`}>{product.is_sold_out ? "Restock" : "Sold out"}</button><button className="delete-action" onClick={() => void deleteProduct(product)} aria-label={`Delete ${product.name}`}><Trash2 size={15} /></button></div></article>)}</div></div>
      <p className="admin-security-note">Product permissions are enforced by Supabase Row Level Security. Never share your password or add secret keys to browser code.</p>
    </section> : null}
  </main>;
}