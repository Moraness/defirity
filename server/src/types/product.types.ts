export type Product = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

export type CreateProductInput = Omit<Product, "id">;

type CreateProductErrors = {
  name: string;
  quantity: string;
  price: string;
};

type CreateProductSuccess = {
  success: true;
  newProduct: Product;
  errors: null;
};

type CreateProductFailure = {
  success: false;
  newProduct: null;
  errors: CreateProductErrors;
};

export type CreateProduct = CreateProductSuccess | CreateProductFailure;
