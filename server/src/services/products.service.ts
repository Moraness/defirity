import type {
  CreateProductInput,
  Product,
  UpdateProduct,
} from "../types/product.types.js";
import { randomUUID } from "node:crypto";

const products: Product[] = [
  {
    id: randomUUID(),
    name: "Office Chair",
    quantity: 15,
    price: 120,
  },
  {
    id: randomUUID(),
    name: "Desk Lamp",
    quantity: 8,
    price: 45,
  },
];

export const getAllProducts = (): Product[] => {
  return products;
};

export const getProductById = (id: string): Product | undefined => {
  return products.find((product) => product.id === id);
};

export const createProduct = ({
  name,
  quantity,
  price,
}: CreateProductInput): Product => {
  const newProduct = {
    id: randomUUID(),
    name,
    quantity,
    price,
  };

  products.push(newProduct);

  return newProduct;
};

export const updateProduct = (id: string, data: UpdateProduct) => {
  const product = products.find((product) => product.id === id);

  if (!product) {
    return {
      success: false,
      updateProduct: null,
    };
  }

  const updateProduct = Object.assign(product, data);

  return {
    success: true,
    updateProduct,
  };
};

export const deleteProduct = (id: string) => {
  const productIndex = products.findIndex((product) => product.id === id);

  if (productIndex === -1) {
    return false;
  }

  products.splice(productIndex, 1);

  return true;
};
