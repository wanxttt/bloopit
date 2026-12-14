
import { products } from "../data/products.ts";
import { db } from "../src/prisma/db.ts";

async function main() {
  const rows = products.map((product) => ({
    ...product,
    tag: product.tag ?? null,
  }));

  const created = await db.orm.public.Product.createAll(rows, {
    onConflict: "skip",
  });

  console.log(`Successfully inserted ${created.length} products.`);
  console.log("Product seeding completed!");
}

main().catch((error) => {
  console.error("Product seeding failed:", error);
  process.exitCode = 1;
});
