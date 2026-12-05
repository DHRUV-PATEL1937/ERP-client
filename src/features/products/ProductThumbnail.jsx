import photos from "../customer/catalogue-images.json";

const aliases = {
  "fresh basil": "Basil",
  "baby spinach": "Spinach Baby",
  "heirloom tomatoes": "Tomatos Round",
  "alphonso mangoes": "Mango Ripe Kp",
  avocados: "Avocadoes",
  "organic carrots": "Carrot Large",
  "beans string": "Beans Green",
  "carrot juicy": "Carrot Large",
  orange: "Orange Navel",
};
const localPhotos = {
  apple: "/products/catalog/apple.webp",
  "bananas green": "/products/catalog/bananas-green.webp",
  "butternut pumpkin": "/products/catalog/butternut-pumpkin.webp",
  "garlic whole": "/products/catalog/garlic-whole.webp",
  "green pumpkin": "/products/catalog/green-pumpkin.webp",
  "tomatos truss": "/products/catalog/tomatoes-truss.webp",
  "chinese broccoli": "/products/catalog/chinese-broccoli.png",
  "kai lan": "/products/catalog/chinese-broccoli.png",
};

export function getProductPhoto(product) {
  const name = (typeof product === "string" ? product : product?.name || "").trim();
  if (!name) return null;
  const key = name.toLowerCase();
  if (localPhotos[key]) return localPhotos[key];
  const target = (aliases[key] || name).toLowerCase();
  return photos.find((item) => item.name.toLowerCase() === target)?.image || null;
}

export default function ProductThumbnail({ product, size = "small" }) {
  const photo = getProductPhoto(product);
  if (!photo) return null;
  return (
    <span className={"product-thumbnail product-thumbnail--" + size} aria-hidden="true">
      <img src={photo} alt="" loading="lazy" />
    </span>
  );
}
