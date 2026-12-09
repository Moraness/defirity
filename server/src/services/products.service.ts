import type {
  CreateProduct,
  CreateProductInput,
  Product,
} from "../types/product.types.js";

const products: Product[] = [
  {
    id: 1,
    name: "Office Chair",
    quantity: 15,
    price: 120,
  },
  {
    id: 2,
    name: "Desk Lamp",
    quantity: 8,
    price: 45,
  },
];

export const getAllProducts = (): Product[] => {
  return products;
};

export const getProductById = (id: number): Product | undefined => {
  return products.find((product) => product.id === id);
};

export const createProduct = ({
  name,
  quantity,
  price,
}: CreateProductInput): CreateProduct  => {
  let errorName = "";
  let errorQuantity = "";
  let errorPrice = "";

  if (!(typeof name === "string" && name.trim().length > 0)) {
    errorName = "Ошибка в названии товара";
  }

  if (!(Number.isInteger(quantity) && quantity >= 0)) {
    errorQuantity = "Ошибка в количестве товаров";
  }

  if (!(Number.isFinite(price) && price > 0)) {
    errorPrice = "Ошибка в цене товара";
  }

  if (!errorName && !errorQuantity && !errorPrice) {
    const newProduct = {
      id: products.length + 1,
      name,
      quantity,
      price,
    };

    products.push(newProduct);

    return {
      success: true,
      newProduct,
      errors: null,
    };
  }

  return {
    success: false,
    newProduct: null,
    errors: {
      name: errorName,
      quantity: errorQuantity,
      price: errorPrice,
    },
  };
};
