import { delay, http, HttpResponse, type RequestHandler } from "msw";
import { z } from "zod";

import { productStatuses } from "../model/product";
import { productFormSchema } from "../model/product-form";
import { normalizeProductQuery } from "../model/product-query";
import {
  ProductNotFoundError,
  productRepository,
  type ProductRepository,
} from "./product-repository";

export const productApiReadLatency = 200;
export const productApiMutationLatency = 350;

export interface CreateProductHandlersOptions {
  repository?: ProductRepository;
  readLatency?: number;
  mutationLatency?: number;
  enableReset?: boolean;
}

function productNotFound(message: string) {
  return HttpResponse.json(
    {
      error: {
        code: "not_found",
        message,
      },
    },
    { status: 404 },
  );
}

function invalidRequest() {
  return HttpResponse.json(
    {
      error: {
        code: "invalid_request",
        message: "Invalid request.",
      },
    },
    { status: 400 },
  );
}

function unexpectedPersistenceFailure() {
  return HttpResponse.json(
    {
      error: {
        code: "internal_error",
        message: "Unexpected persistence failure.",
      },
    },
    { status: 500 },
  );
}

async function respondToProductApiRequest(operation: () => Promise<Response>): Promise<Response> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return invalidRequest();
    }

    if (error instanceof ProductNotFoundError) {
      return productNotFound(error.message);
    }

    return unexpectedPersistenceFailure();
  }
}

const productQueryEntriesSchema = z
  .array(z.tuple([z.string(), z.string()]))
  .superRefine((entries, context) => {
    const seenKeys = new Set<string>();

    entries.forEach(([key], index) => {
      if (seenKeys.has(key)) {
        context.addIssue({
          code: "custom",
          message: "Product query keys must not be repeated.",
          path: [index, 0],
        });
      }

      seenKeys.add(key);
    });
  });
const productIdSchema = z.coerce.number().int().positive();
const productIdsSchema = z.array(z.number().int().positive()).min(1);
const batchStatusSchema = z.strictObject({
  productIds: productIdsSchema,
  status: z.enum(productStatuses),
});
const batchDeleteSchema = z.strictObject({
  productIds: productIdsSchema,
});

function toQueryInput(searchParams: URLSearchParams): Record<string, string> {
  return Object.fromEntries(productQueryEntriesSchema.parse([...searchParams]));
}

export function createProductHandlers(
  options: CreateProductHandlersOptions = {},
): RequestHandler[] {
  const repository = options.repository ?? productRepository;
  const readLatency = options.readLatency ?? productApiReadLatency;
  const mutationLatency = options.mutationLatency ?? productApiMutationLatency;
  const enableReset =
    options.enableReset ?? (import.meta.env.DEV || import.meta.env.MODE === "test");

  const handlers: RequestHandler[] = [
    http.get("*/api/products", async ({ request }) => {
      await delay(readLatency);

      return respondToProductApiRequest(async () => {
        const query = normalizeProductQuery(toQueryInput(new URL(request.url).searchParams));
        return HttpResponse.json(await repository.list(query));
      });
    }),
    http.get("*/api/products/:productId", async ({ params }) => {
      await delay(readLatency);

      return respondToProductApiRequest(async () => {
        const productId = productIdSchema.parse(params.productId);
        const product = await repository.get(productId);
        return product === undefined
          ? productNotFound(`Product ${productId} does not exist.`)
          : HttpResponse.json(product);
      });
    }),
    http.get("*/api/categories", async () => {
      await delay(readLatency);

      return respondToProductApiRequest(async () => {
        return HttpResponse.json(await repository.listCategories());
      });
    }),
    http.put("*/api/products/:productId", async ({ params, request }) => {
      await delay(mutationLatency);

      return respondToProductApiRequest(async () => {
        const productId = productIdSchema.parse(params.productId);
        const values = productFormSchema.parse(await request.json());
        const product = await repository.update(productId, values);
        return product === undefined
          ? productNotFound(`Product ${productId} does not exist.`)
          : HttpResponse.json(product);
      });
    }),
    http.post("*/api/products/batch-status", async ({ request }) => {
      await delay(mutationLatency);

      return respondToProductApiRequest(async () => {
        const { productIds, status } = batchStatusSchema.parse(await request.json());
        await repository.updateStatus(productIds, status);
        return new HttpResponse(null, { status: 204 });
      });
    }),
    http.post("*/api/products/batch-delete", async ({ request }) => {
      await delay(mutationLatency);

      return respondToProductApiRequest(async () => {
        const { productIds } = batchDeleteSchema.parse(await request.json());
        await repository.deleteMany(productIds);
        return new HttpResponse(null, { status: 204 });
      });
    }),
    http.delete("*/api/products/:productId", async ({ params }) => {
      await delay(mutationLatency);

      return respondToProductApiRequest(async () => {
        const productId = productIdSchema.parse(params.productId);
        return (await repository.delete(productId))
          ? new HttpResponse(null, { status: 204 })
          : productNotFound(`Product ${productId} does not exist.`);
      });
    }),
  ];

  if (enableReset) {
    handlers.push(
      http.post("*/api/product-management/reset", async () => {
        await delay(mutationLatency);

        return respondToProductApiRequest(async () => {
          await repository.reset();
          return new HttpResponse(null, { status: 204 });
        });
      }),
    );
  }

  return handlers;
}

export const productHandlers = createProductHandlers();
