import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import { Image } from "@/shared/ui";

test("Image shows a visual-only Skeleton while a defined source is loading", async () => {
  const screen = await render(
    <Image alt="範例圖片" className="size-20 rounded-lg" src="https://example.test/image.png" />,
  );

  const skeleton = screen.container.querySelector('[data-slot="skeleton"]');

  expect(skeleton).not.toBeNull();
  expect(skeleton).toHaveAttribute("aria-hidden", "true");
  await expect.element(screen.getByRole("img", { name: "範例圖片" })).not.toBeVisible();
});

test("Image replaces the Skeleton with the accessible native image after load", async () => {
  const screen = await render(
    <Image alt="已載入圖片" className="size-20" src="https://example.test/loaded.png" />,
  );
  const image = screen.container.querySelector("img");

  expect(image).not.toBeNull();
  image?.dispatchEvent(new Event("load"));

  await expect.element(screen.getByRole("img", { name: "已載入圖片" })).toBeVisible();
  expect(screen.container.querySelector('[data-slot="skeleton"]')).toBeNull();
});

test("Image replaces the Skeleton with the accessible default fallback after an error", async () => {
  const screen = await render(
    <Image
      alt="原始圖片"
      className="size-20"
      fallbackLabel="圖片載入失敗"
      src="https://example.test/error.png"
    />,
  );
  const image = screen.container.querySelector("img");

  expect(image).not.toBeNull();
  image?.dispatchEvent(new Event("error"));

  await expect.element(screen.getByRole("img", { name: "圖片載入失敗" })).toBeVisible();
  expect(screen.container.querySelector('[data-slot="skeleton"]')).toBeNull();
});

test("Image skips the Skeleton and uses alt as the fallback label when src is missing", async () => {
  const screen = await render(<Image alt="沒有來源的圖片" className="size-20" />);

  await expect.element(screen.getByRole("img", { name: "沒有來源的圖片" })).toBeVisible();
  expect(screen.container.querySelector('[data-slot="skeleton"]')).toBeNull();
  expect(screen.container.querySelector("img")).toBeNull();
});

test("Image returns to the Skeleton immediately when src changes without a caller key", async () => {
  const screen = await render(
    <Image alt="可切換圖片" className="size-20" src="https://example.test/first.png" />,
  );
  screen.container.querySelector("img")?.dispatchEvent(new Event("load"));
  await expect.element(screen.getByRole("img", { name: "可切換圖片" })).toBeVisible();

  await screen.rerender(
    <Image alt="可切換圖片" className="size-20" src="https://example.test/second.png" />,
  );

  expect(screen.container.querySelector('[data-slot="skeleton"]')).not.toBeNull();
  expect(screen.container.querySelector("img")).toHaveAttribute(
    "src",
    "https://example.test/second.png",
  );
  await expect.element(screen.getByRole("img", { name: "可切換圖片" })).not.toBeVisible();
});

test("Image forwards native image props and ref while preserving consumer event callbacks", async () => {
  const imageRef = createRef<HTMLImageElement>();
  const onError = vi.fn();
  const onLoad = vi.fn();
  const screen = await render(
    <Image
      ref={imageRef}
      alt="原生圖片"
      className="size-20 rounded-lg"
      decoding="sync"
      imgClassName="object-cover"
      loading="eager"
      sizes="80px"
      src="https://example.test/native.png"
      srcSet="https://example.test/native.png 1x"
      onError={onError}
      onLoad={onLoad}
    />,
  );
  const frame = screen.container.querySelector('[data-slot="image"]');
  const image = screen.container.querySelector("img");

  expect(frame).toHaveClass("size-20", "rounded-lg");
  expect(image).toBe(imageRef.current);
  expect(image).toHaveClass("object-cover");
  expect(image).toHaveAttribute("decoding", "sync");
  expect(image).toHaveAttribute("loading", "eager");
  expect(image).toHaveAttribute("sizes", "80px");
  expect(image).toHaveAttribute("srcset", "https://example.test/native.png 1x");

  image?.dispatchEvent(new Event("load"));
  expect(onLoad).toHaveBeenCalledOnce();

  image?.dispatchEvent(new Event("error"));
  expect(onError).toHaveBeenCalledOnce();
  await expect.element(screen.getByRole("img", { name: "原生圖片" })).toBeVisible();
});
