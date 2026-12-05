import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

const aliases = {
  "fresh basil": "Basil",
  "baby spinach": "Spinach Baby",
  "heirloom tomatoes": "Tomatos Round",
  "alphonso mangoes": "Mango Ripe Kp",
  avocados: "Avocadoes",
  "organic carrots": "Carrot Large",
};
export function useProductPhoto(product) {
  const name = typeof product === "string" ? product : product?.name;
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    let active = true;
    if (!name) {
      setPhoto(null);
      return () => { active = false; };
    }
    import("../customer/catalogue-images.json")
      .then(({ default: photos }) => {
        const target = (aliases[name.toLowerCase()] || name).toLowerCase();
        const match = photos.find((item) => item.name.toLowerCase() === target);
        if (active) setPhoto(match?.image || null);
      })
      .catch(() => {
        if (active) setPhoto(null);
      });
    return () => { active = false; };
  }, [name]);
  return photo;
}

function productIcon(product) {
  const category = [product?.category || "", product?.name || ""].join(" ").toLowerCase();
  if (/fruit|berry|apple|mango|citrus/.test(category)) return "🍎";
  if (/herb/.test(category)) return "🌿";
  if (/leaf|green|spinach|lettuce/.test(category)) return "🥬";
  if (/dairy|cheese/.test(category)) return "🧀";
  if (/mushroom/.test(category)) return "🍄";
  return "🥕";
}

export default function ProductThumbnail({ product, size = "small" }) {
  const photo = useProductPhoto(product);
  return (
    <span className={"product-thumbnail product-thumbnail--" + size} aria-hidden="true">
      {photo ? <img src={photo} alt="" loading="lazy" /> : <span>{productIcon(product)}<Leaf size={12} /></span>}
    </span>
  );
}
