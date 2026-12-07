const products = [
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

export const getAllProducts = () => {
  return products;
};

export const getProductById = (id: number) => {
  return products.find((product) => product.id === id);
};

export const createProduct = (data: {
  name: string;
  quantity: number;
  price: number;
}) => {
  const { name, quantity, price } = data;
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
      newProduct,
      errors: null,
    };
  }

  return {
    newProduct: null,
    errors: {
      name: errorName,
      quantity: errorQuantity,
      price: errorPrice,
    },
  };
};
