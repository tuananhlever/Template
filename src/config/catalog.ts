export type Product = {
  sku: string;
  name: string;
  variant: string;
  /**
   * Price in major units for store.currency.
   * 48 with USD is $48.00. 350000 with VND is 350.000 ₫.
   * The server converts this to minor units. Never take a price from the browser.
   */
  price: number;
  swatch: string;
  /** Path under public/. Shown on the landing page, the shop grid, and the order summary. */
  image: string;
};

export const catalog: Product[] = [
  {
    sku: "print-shirt",
    name: "Print Shirt",
    variant: "Indigo",
    price: 78,
    swatch: "#7f93ab",
    image: "/catalog/print-shirt.jpg",
  },
  {
    sku: "camel-coat",
    name: "Camel Wrap Coat",
    variant: "Camel",
    price: 248,
    swatch: "#c4a574",
    image: "/catalog/camel-coat.jpg",
  },
  {
    sku: "rose-trouser",
    name: "Relaxed Trouser",
    variant: "Dusty rose",
    price: 118,
    swatch: "#d7a898",
    image: "/catalog/rose-trouser.jpg",
  },
  {
    sku: "cotton-dress",
    name: "Cotton Dress",
    variant: "White",
    price: 138,
    swatch: "#f4f1ea",
    image: "/catalog/cotton-dress.jpg",
  },
  {
    sku: "knit-poncho",
    name: "Knit Poncho",
    variant: "Ivory",
    price: 96,
    swatch: "#efe6d6",
    image: "/catalog/knit-poncho.jpg",
  },
  {
    sku: "field-jacket",
    name: "Field Jacket",
    variant: "Olive",
    price: 168,
    swatch: "#5c5346",
    image: "/catalog/field-jacket.jpg",
  },
];
